// La memoria de Helpi: una base de datos PostgreSQL propia ("helpi-db" en
// EasyPanel). Se puede mirar desde pgAdmin. Tablas:
//
//   contactos  una fila por chat: nombre, negocio, necesidad, notas y el estado
//              de Helpi en ese chat (inactivo / activo / pausado).
//   mensajes   el historial de cada chat: quién dijo qué y cuándo.
//   llamadas   las llamadas agendadas, con marcas de los recordatorios enviados.
//   enviados   los ids de WhatsApp de lo que mandó Helpi, para no confundir sus
//              propios mensajes con los que escribe Abiezer desde el celular.
//   gastos     lo que se gastó en Claude cada día (para el tope diario).
//
// Seguridad: todos los valores van como parámetros ($1, $2…), nunca pegados al
// texto de la consulta. Así un mensaje con comillas o código no puede romper nada.

import type { Contacto, EstadoChat, Llamada, Mensaje } from './tipos.ts';

/** Cualquier cosa que sepa hacer consultas: pg.Pool en producción, PGlite en las pruebas. */
export type Consulta = (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;

// Cada sentencia por separado (algunos drivers no aceptan varias en una sola llamada).
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS contactos (
    jid             text PRIMARY KEY,           -- el chat ("57300…@s.whatsapp.net" o "…@lid")
    destino         text NOT NULL,              -- a dónde se le escribe (el número real si se conoce)
    nombre          text,
    negocio         text,
    necesidad       text,
    notas           text,
    estado          text NOT NULL DEFAULT 'inactivo' CHECK (estado IN ('inactivo', 'activo', 'pausado')),
    silencio_hasta  timestamptz,                -- Abiezer escribió: Helpi calla hasta esta hora
    creado          timestamptz NOT NULL DEFAULT now(),
    actualizado     timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mensajes (
    id      bigserial PRIMARY KEY,
    jid     text NOT NULL,
    wa_id   text,                               -- el id del mensaje en WhatsApp
    quien   text NOT NULL CHECK (quien IN ('cliente', 'helpi', 'abiezer')),
    texto   text NOT NULL,
    audio   boolean NOT NULL DEFAULT false,     -- true si el texto es la transcripción de una nota de voz
    fecha   timestamptz NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS mensajes_por_chat ON mensajes (jid, fecha)',
  `CREATE TABLE IF NOT EXISTS llamadas (
    id              serial PRIMARY KEY,
    jid             text NOT NULL,
    evento_id       text NOT NULL,              -- el id del evento en Google Calendar
    inicio          timestamptz NOT NULL,
    estado          text NOT NULL DEFAULT 'agendada' CHECK (estado IN ('agendada', 'terminada', 'cancelada')),
    creada          timestamptz NOT NULL DEFAULT now(),  -- cuándo se agendó (o se movió por última vez)
    recordado_dia   boolean NOT NULL DEFAULT false,
    recordado_hora  boolean NOT NULL DEFAULT false,
    aviso_post      boolean NOT NULL DEFAULT false
  )`,
  // Una sola llamada agendada por persona: lo garantiza la base de datos misma.
  `CREATE UNIQUE INDEX IF NOT EXISTS una_llamada_activa ON llamadas (jid) WHERE estado = 'agendada'`,
  `CREATE TABLE IF NOT EXISTS enviados (
    wa_id  text PRIMARY KEY,
    fecha  timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS gastos (
    dia  date PRIMARY KEY,
    usd  numeric NOT NULL DEFAULT 0
  )`,
];

// Nombre en el código → nombre de la columna. Solo estos campos se pueden cambiar.
const COLUMNAS_CONTACTO: Record<string, string> = {
  destino: 'destino', nombre: 'nombre', negocio: 'negocio', necesidad: 'necesidad',
  notas: 'notas', estado: 'estado', silencioHasta: 'silencio_hasta',
};
const COLUMNAS_LLAMADA: Record<string, string> = {
  eventoId: 'evento_id', inicio: 'inicio', estado: 'estado', recordadoDia: 'recordado_dia',
  recordadoHora: 'recordado_hora', avisoPost: 'aviso_post', creada: 'creada',
};

const aContacto = (r: any): Contacto => ({
  jid: r.jid, destino: r.destino, nombre: r.nombre, negocio: r.negocio, necesidad: r.necesidad,
  notas: r.notas, estado: r.estado as EstadoChat, silencioHasta: r.silencio_hasta ?? null,
});
const aLlamada = (r: any): Llamada => ({
  id: Number(r.id), jid: r.jid, eventoId: r.evento_id, inicio: r.inicio, estado: r.estado, creada: r.creada,
  recordadoDia: r.recordado_dia, recordadoHora: r.recordado_hora, avisoPost: r.aviso_post,
});

/** Arma "col1 = $2, col2 = $3" solo con los campos permitidos que vienen en `campos`. */
function asignaciones(campos: Record<string, unknown>, columnas: Record<string, string>) {
  const pares = Object.entries(campos).filter(([k, v]) => k in columnas && v !== undefined);
  return { sql: pares.map(([k], i) => `${columnas[k]} = $${i + 2}`).join(', '), valores: pares.map(([, v]) => v) };
}

export function crearDb(q: Consulta) {
  return {
    /** Crea las tablas si no existen. Se puede correr las veces que sea. */
    async migrar(): Promise<void> {
      for (const sentencia of TABLAS) await q(sentencia);
    },

    /** El contacto de un chat; si es nuevo, lo crea como "inactivo". */
    async contacto(jid: string, destino: string): Promise<Contacto> {
      // Si ahora se conoce el número real, reemplaza al código "@lid" (nunca al revés).
      const { rows } = await q(
        `INSERT INTO contactos (jid, destino) VALUES ($1, $2)
         ON CONFLICT (jid) DO UPDATE SET destino = CASE
           WHEN excluded.destino LIKE '%@s.whatsapp.net' THEN excluded.destino ELSE contactos.destino END
         RETURNING *`,
        [jid, destino],
      );
      return aContacto(rows[0]);
    },

    /**
     * El chat ya guardado de esta persona, aunque WhatsApp lo nombre distinto esta
     * vez: el mismo chat puede llegar como "…@lid" o como "…@s.whatsapp.net".
     * Primero se busca por el chat exacto; si no, por el número.
     */
    async contactoPor(jid: string, destino: string): Promise<Contacto | null> {
      const { rows } = await q(
        `SELECT * FROM contactos WHERE jid = $1 OR jid = $2 OR destino = $1 OR destino = $2
         ORDER BY (jid = $1) DESC, actualizado DESC LIMIT 1`,
        [jid, destino]);
      return rows[0] ? aContacto(rows[0]) : null;
    },

    async contactoDe(jid: string): Promise<Contacto | null> {
      const { rows } = await q('SELECT * FROM contactos WHERE jid = $1', [jid]);
      return rows[0] ? aContacto(rows[0]) : null;
    },

    /**
     * ¿Helpi está atendiendo este chat? Acepta el chat ("…@s.whatsapp.net",
     * "…@lid") o solo el número ("573001112233"), que es lo que tiene el bot personal.
     */
    async estaActivo(chatONumero: string): Promise<boolean> {
      const { rows } = await q(
        `SELECT 1 FROM contactos WHERE estado = 'activo'
           AND (jid = $1 OR destino = $1 OR destino = $1 || '@s.whatsapp.net') LIMIT 1`,
        [chatONumero]);
      return rows.length > 0;
    },

    async guardarContacto(jid: string, campos: Partial<Omit<Contacto, 'jid'>>): Promise<void> {
      const { sql, valores } = asignaciones(campos, COLUMNAS_CONTACTO);
      if (!sql) return;
      await q(`UPDATE contactos SET ${sql}, actualizado = now() WHERE jid = $1`, [jid, ...valores]);
    },

    async guardarMensaje(jid: string, m: Mensaje & { waId?: string }): Promise<void> {
      await q('INSERT INTO mensajes (jid, wa_id, quien, texto, audio, fecha) VALUES ($1, $2, $3, $4, $5, $6)',
        [jid, m.waId ?? null, m.quien, m.texto, m.audio, m.fecha]);
    },

    /**
     * Los últimos `n` mensajes del chat, del más viejo al más nuevo, en el orden
     * en que Helpi los guardó (no por la hora de WhatsApp): un mensaje que el
     * cliente mandó mientras Helpi escribía va después de la respuesta de Helpi,
     * porque es lo que todavía falta contestar.
     */
    async historial(jid: string, n = 40): Promise<Mensaje[]> {
      const { rows } = await q(
        'SELECT quien, texto, audio, fecha FROM mensajes WHERE jid = $1 ORDER BY id DESC LIMIT $2', [jid, n]);
      return rows.reverse().map((r) => ({ quien: r.quien, texto: r.texto, audio: r.audio, fecha: r.fecha }));
    },

    /** Cuántos mensajes mandó el cliente desde `desde` (para el tope anti-abuso). */
    async contarDelCliente(jid: string, desde: Date): Promise<number> {
      const { rows } = await q(
        "SELECT count(*) AS n FROM mensajes WHERE jid = $1 AND quien = 'cliente' AND fecha >= $2", [jid, desde]);
      return Number(rows[0].n);
    },

    async marcarEnviado(waId: string): Promise<void> {
      await q('INSERT INTO enviados (wa_id) VALUES ($1) ON CONFLICT DO NOTHING', [waId]);
    },

    async esEnviado(waId: string): Promise<boolean> {
      const { rows } = await q('SELECT 1 FROM enviados WHERE wa_id = $1', [waId]);
      return rows.length > 0;
    },

    /** La llamada agendada de este chat, si tiene una. */
    async llamadaActiva(jid: string): Promise<Llamada | null> {
      const { rows } = await q("SELECT * FROM llamadas WHERE jid = $1 AND estado = 'agendada'", [jid]);
      return rows[0] ? aLlamada(rows[0]) : null;
    },

    /** La llamada más reciente del chat, en cualquier estado (para saber si ya pasó). */
    async ultimaLlamada(jid: string): Promise<Llamada | null> {
      const { rows } = await q('SELECT * FROM llamadas WHERE jid = $1 ORDER BY inicio DESC LIMIT 1', [jid]);
      return rows[0] ? aLlamada(rows[0]) : null;
    },

    async crearLlamada(jid: string, eventoId: string, inicio: Date): Promise<Llamada> {
      const { rows } = await q('INSERT INTO llamadas (jid, evento_id, inicio) VALUES ($1, $2, $3) RETURNING *',
        [jid, eventoId, inicio]);
      return aLlamada(rows[0]);
    },

    async actualizarLlamada(id: number, campos: Partial<Llamada>): Promise<void> {
      const { sql, valores } = asignaciones(campos, COLUMNAS_LLAMADA);
      if (!sql) return;
      await q(`UPDATE llamadas SET ${sql} WHERE id = $1`, [id, ...valores]);
    },

    /** Las llamadas que todavía pueden necesitar un recordatorio o un aviso. */
    async llamadasPorRevisar(): Promise<Llamada[]> {
      const { rows } = await q(
        "SELECT * FROM llamadas WHERE estado = 'agendada' OR (estado = 'terminada' AND NOT aviso_post) ORDER BY inicio");
      return rows.map(aLlamada);
    },

    /** Suma un gasto al día ('2026-12-10') y devuelve el total del día en dólares. */
    async sumarGasto(dia: string, usd: number): Promise<number> {
      const { rows } = await q(
        'INSERT INTO gastos (dia, usd) VALUES ($1, $2) ON CONFLICT (dia) DO UPDATE SET usd = gastos.usd + excluded.usd RETURNING usd',
        [dia, usd]);
      return Number(rows[0].usd);
    },
  };
}

export type Db = ReturnType<typeof crearDb>;
