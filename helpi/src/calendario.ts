// Cliente de Google Calendar. Helpy entra con una cuenta robot (cuenta de
// servicio de Google Cloud, proyecto «Helpy») a la que Abiezer le compartió:
//   - su calendario principal, solo «ver información de disponibilidad»: Helpy
//     sabe a qué horas está ocupado, nunca qué dicen sus eventos;
//   - el calendario «Llamadas AXG25», el único donde Helpy crea, mueve y borra.
//
// Acciones: ver lo ocupado, crear, mover, cancelar y leer un evento.

import { createSign } from 'node:crypto';
import type { Intervalo } from './tipos.ts';

export interface Calendario {
  ocupados(desde: Date, hasta: Date): Promise<Intervalo[]>;
  // clave: la misma reserva da la misma clave; si se repite, se devuelve el evento ya creado.
  crear(e: { inicio: Date; fin: Date; titulo: string; descripcion: string; clave: string }): Promise<string>;
  mover(eventoId: string, inicio: Date, fin: Date): Promise<void>;
  cancelar(eventoId: string): Promise<void>;
  leer(eventoId: string): Promise<{ inicio: Date } | null>;
}

export interface ConfigCalendario {
  cuenta: { client_email: string; private_key: string };  // el JSON de la llave de la cuenta robot
  principal: string;  // id del calendario de Abiezer (su correo de Gmail)
  llamadas: string;   // id del calendario «Llamadas AXG25»
}

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/calendar/v3';

/** Error de Google con su código HTTP, para distinguir «no existe» (404/410) de una caída. */
class ErrorGoogle extends Error {
  estado: number;
  constructor(estado: number, mensaje: string) { super(mensaje); this.estado = estado; }
}
const yaNoExiste = (e: unknown) => e instanceof ErrorGoogle && (e.estado === 404 || e.estado === 410);

export function crearCalendario(
  cfg: ConfigCalendario,
  fetchFn: typeof fetch = fetch,
  ahora: () => number = Date.now,
): Calendario {
  let token: { valor: string; vence: number } | null = null;

  /** Un token de acceso de una hora, firmado con la llave de la cuenta robot (JWT RS256). */
  async function tokenDeAcceso(): Promise<string> {
    if (token && ahora() < token.vence - 60_000) return token.valor;
    const iat = Math.floor(ahora() / 1000);
    const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const sinFirma = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
      iss: cfg.cuenta.client_email, scope: 'https://www.googleapis.com/auth/calendar', aud: TOKEN_URL, iat, exp: iat + 3600,
    })}`;
    const firma = createSign('RSA-SHA256').update(sinFirma).sign(cfg.cuenta.private_key, 'base64url');
    const r = await fetchFn(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${sinFirma}.${firma}` }),
      signal: AbortSignal.timeout(15_000),
    });
    const datos: any = await r.json().catch(() => ({}));
    if (!r.ok || !datos.access_token) throw new ErrorGoogle(r.status, `Google no dio acceso al calendario (${r.status}): ${String(datos.error_description ?? datos.error ?? '').slice(0, 200)}`);
    token = { valor: datos.access_token, vence: ahora() + Number(datos.expires_in ?? 3600) * 1000 };
    return token.valor;
  }

  /** Llama a la API de Calendar y devuelve su JSON (o null si no trae cuerpo). */
  async function api(metodo: string, ruta: string, cuerpo?: unknown): Promise<any> {
    const r = await fetchFn(`${API}${ruta}`, {
      method: metodo,
      headers: { authorization: `Bearer ${await tokenDeAcceso()}`, ...(cuerpo ? { 'content-type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: AbortSignal.timeout(15_000),  // si Google no contesta en 15 s, se da por caído
    });
    const texto = await r.text();
    const datos = texto ? JSON.parse(texto) : null;
    if (!r.ok) throw new ErrorGoogle(r.status, `Google Calendar respondió ${r.status}: ${String(datos?.error?.message ?? '').slice(0, 200)}`);
    return datos;
  }

  const eventos = `/calendars/${encodeURIComponent(cfg.llamadas)}/events`;
  const evento = (id: string) => `${eventos}/${encodeURIComponent(id)}`;

  async function ocupados(desde: Date, hasta: Date): Promise<Intervalo[]> {
    const r = await api('POST', '/freeBusy', {
      timeMin: desde.toISOString(), timeMax: hasta.toISOString(),
      items: [{ id: cfg.principal }, { id: cfg.llamadas }],
    });
    return [cfg.principal, cfg.llamadas].flatMap((id) => {
      const c = r.calendars?.[id];
      // Sin permiso, Google no da error: devuelve el calendario vacío con «errors». Darlo por libre sería agendar encima.
      if (!c || c.errors?.length) throw new Error(`El calendario ${id} no está compartido con Helpy (${c?.errors?.[0]?.reason ?? 'sin respuesta'})`);
      return c.busy.map((b: { start: string; end: string }) => ({ inicio: new Date(b.start), fin: new Date(b.end) }));
    });
  }

  // Helpy es un solo proceso: esta cola hace que dos reservas no revisen y creen a la vez.
  let cola: Promise<unknown> = Promise.resolve();
  const enFila = <T>(fn: () => Promise<T>): Promise<T> => {
    const r = cola.then(fn);
    cola = r.catch(() => {});
    return r;
  };

  return {
    ocupados,

    /**
     * Crea el evento y devuelve su id. Rechaza con «ocupado» si el espacio se
     * cruza con algo, salvo que sea un evento con esta misma clave (un reintento).
     */
    crear: ({ inicio, fin, titulo, descripcion, clave }) => enFila(async () => {
      const ya = await api('GET', `${eventos}?privateExtendedProperty=${encodeURIComponent(`helpy=${clave}`)}`);
      if (ya.items?.length) return String(ya.items[0].id);
      // Solo cuentan los que de verdad se cruzan (uno que termina justo a la hora de inicio no estorba).
      if ((await ocupados(inicio, fin)).some((o) => o.inicio < fin && o.fin > inicio)) throw new Error('El calendario dijo: ocupado');
      const ev = await api('POST', eventos, {
        summary: titulo, description: descripcion,
        start: { dateTime: inicio.toISOString() }, end: { dateTime: fin.toISOString() },
        extendedProperties: { private: { helpy: clave } },  // marca invisible para reconocer el reintento
      });
      return String(ev.id);
    }),

    async mover(eventoId, inicio, fin) {
      try {
        await api('PATCH', evento(eventoId), { start: { dateTime: inicio.toISOString() }, end: { dateTime: fin.toISOString() } });
      } catch (e) {
        throw yaNoExiste(e) ? new Error('El calendario dijo: no existe el evento') : e;
      }
    },

    async cancelar(eventoId) {
      try {
        await api('DELETE', evento(eventoId));
      } catch (e) {
        if (!yaNoExiste(e)) throw e; // si ya no existe, no hay nada que cancelar
      }
    },

    /** La hora actual del evento (por si Abiezer lo movió a mano), o null si lo borró. */
    async leer(eventoId) {
      try {
        const ev = await api('GET', evento(eventoId));
        return ev.status === 'cancelled' ? null : { inicio: new Date(ev.start.dateTime) };
      } catch (e) {
        if (yaNoExiste(e)) return null;
        throw e;
      }
    },
  };
}
