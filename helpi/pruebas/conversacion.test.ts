// Pruebas de la conversación completa: mensajes que llegan, Helpy que piensa y
// responde, herramientas de agenda y avisos al dueño. Todo con piezas falsas
// (WhatsApp, calendario, Claude y transcripción) y una base de datos en memoria.
import { test, before } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { crearDb } from '../src/db.ts';
import { crearConversacion } from '../src/conversacion.ts';
import { FRASE_SEGURA, FRASE_SEGURA_AGENDADA, revisarSalida } from '../src/guardia.ts';
import { INSTRUCCIONES, FICHA, AGENDA, SISTEMA, contextoDelTurno } from '../src/prompt.ts';
import { NOMBRES_CLIPS } from '../src/clips.ts';
import type { Deps, Entrante } from '../src/tipos.ts';

const AHORA = new Date('2026-12-09T08:00:00-05:00'); // miércoles 8:00 a. m.
const pg = new PGlite();
const db = crearDb((sql, params) => pg.query(sql, params as any[]));
before(() => db.migrar());

// Cada prueba usa un chat distinto para no pisarse.
let cuenta = 0;
function nuevoChat() {
  cuenta++;
  const numero = `5730011${String(cuenta).padStart(5, '0')}`;
  return { jid: `${numero}@s.whatsapp.net`, numero };
}

let idMensaje = 0;
function evento(jid: string, deMi: boolean, texto: string, extra: Partial<Entrante> = {}): Entrante {
  const id = `M${++idMensaje}`;
  return {
    id, jid, destino: jid, deMi, tipo: 'texto', texto, fecha: AHORA, nombrePerfil: 'Ana',
    clave: { id, remoteJid: jid, fromMe: deMi }, ...extra,
  };
}

// Respuestas falsas de Claude.
const uso = { input_tokens: 1000, output_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
const responde = (texto: string) => ({ content: [{ type: 'text', text: texto }], stop_reason: 'end_turn', usage: uso });
const usa = (name: string, input: unknown) =>
  ({ content: [{ type: 'tool_use', id: `tu${++idMensaje}`, name, input }], stop_reason: 'tool_use', usage: uso });

interface Opciones {
  guion?: unknown[];                       // lo que "responde" Claude, en orden
  cal?: 'ok' | 'caido' | 'lento' | null;   // null = sin calendario; lento = crea el evento pero no contesta a tiempo
  eco?: boolean;                           // simular el eco de Evolution antes de devolver el id
  ahora?: Date;
  reloj?: () => Date;                      // un reloj que avanza (reemplaza a ahora)
  alEnviar?: (conv: ReturnType<typeof crearConversacion>) => Promise<void>; // pasa algo mientras Helpy envía
  alPensar?: (conv: ReturnType<typeof crearConversacion>) => Promise<void>; // pasa algo mientras Claude piensa
}

function montar(o: Opciones = {}) {
  const textos: { destino: string; texto: string; delay: number }[] = [];
  const audios: string[] = [];
  const orden: string[] = []; // lo que ve la persona, en orden: presencia, textos y audios
  const grupo: string[] = [];
  const llamadasClaude: any[] = [];
  const creados: any[] = [];
  const guion = [...(o.guion ?? [])];
  let n = 0;
  let conv: ReturnType<typeof crearConversacion>;

  const evo = {
    async enviarTexto(destino: string, texto: string, delay: number) {
      if (destino === 'g@g.us') { grupo.push(texto); return `G${++n}`; }
      textos.push({ destino, texto, delay });
      orden.push('texto');
      if (o.alEnviar) await o.alEnviar(conv);
      // Evolution avisa el mensaje propio ("fromMe") antes de contestar con su id.
      if (o.eco) await conv.alRecibir(evento(destino, true, texto));
      return `H${++n}`;
    },
    async enviarAudio(destino: string, _base64: string, delay: number) { audios.push(destino); orden.push(`audio ${delay}`); return `A${++n}`; },
    async presencia(_destino: string, estado: string) { orden.push(estado); },
    async marcarLeido() {},
    async base64DeMedia() { return 'T2dnUw=='; },
  };
  const cal = o.cal === null ? null : {
    async ocupados() { if (o.cal === 'caido') throw new Error('timeout'); return []; },
    async crear(e: any) {
      if (o.cal === 'caido') throw new Error('timeout');
      if (o.cal === 'lento') {
        // Como Google Calendar: con la misma clave devuelve el evento que ya creó.
        if (creados.some((x) => x.clave === e.clave)) return 'ev1';
        creados.push(e);
        throw new Error('The operation was aborted due to timeout');
      }
      creados.push(e);
      return 'ev1';
    },
    async mover() {},
    async cancelar() {},
    async leer() { return null; },
  };
  const claude = {
    messages: {
      async create(p: unknown) {
        llamadasClaude.push(structuredClone(p));
        if (o.alPensar) await o.alPensar(conv);
        return guion.shift() ?? responde('Listo 🙂');
      },
    },
  };
  // 4.000 bytes de mp3 a 32 kbps: un segundo de audio.
  const clips = Object.fromEntries(NOMBRES_CLIPS.map((c) => [c, { texto: `clip ${c}`, base64: Buffer.alloc(4000).toString('base64') }])) as Deps['clips'];
  const d: Deps = {
    db, evo, cal, claude: claude as any, clips,
    transcribir: async () => 'quiero agendar el viernes',
    verImagen: async () => ({ texto: 'comprobante de Nequi por 35.000 pesos', usd: 0.0003 }),
    grupoAvisos: 'g@g.us', ahora: o.reloj ?? (() => o.ahora ?? AHORA), recientes: new Map(), esperaMs: 0, azar: () => 0.5,
  };
  conv = crearConversacion(d);
  return { d, conv, textos, audios, orden, grupo, llamadasClaude, creados };
}

/** Espera hasta que `cond` se cumpla (máximo 2 s). */
async function hasta(cond: () => boolean) {
  for (let i = 0; i < 400 && !cond(); i++) await new Promise((r) => setTimeout(r, 5));
  assert.ok(cond(), 'no pasó a tiempo');
  await new Promise((r) => setTimeout(r, 30)); // deja terminar lo que siga en el turno
}
const unRato = () => new Promise((r) => setTimeout(r, 60));

async function chatActivo() {
  const c = nuevoChat();
  await db.contacto(c.jid, c.jid);
  await db.guardarContacto(c.jid, { estado: 'activo' });
  return c;
}
/** El texto del último tool_result que vio Claude. */
const resultadoHerramienta = (llamada: any) => llamada.messages.at(-1).content[0].content as string;

// ── Prompt ──────────────────────────────────────────────────────────────────

test('la ficha, la agenda y la frase segura pasan la guardia (no cuentan como filtrar el prompt)', () => {
  const lineas = `${FICHA}\n${AGENDA}`.split('\n').map((l) => l.replace(/^[-\s]+/, '').trim()).filter(Boolean);
  for (const l of [...lineas, FRASE_SEGURA, FRASE_SEGURA_AGENDADA]) assert.ok(revisarSalida(l, INSTRUCCIONES).ok, l);
  assert.ok(SISTEMA.includes(FICHA) && SISTEMA.includes(AGENDA) && SISTEMA.includes(INSTRUCCIONES));
  // La hora actual va en el contexto del turno, nunca en el prompt fijo (así queda en caché).
  assert.ok(!SISTEMA.includes('Ahora es'));
});

test('la ficha responde todas las preguntas frecuentes de axg25.com', () => {
  const web = readFileSync(new URL('../../src/app/page.tsx', import.meta.url), 'utf8');
  const preguntas = [...web.slice(web.indexOf('const FAQ')).matchAll(/\bq: "([^"]+)"/g)].map((x) => x[1]);
  assert.ok(preguntas.length >= 8, 'no encontré las preguntas de la web');
  for (const p of preguntas) assert.ok(FICHA.includes(p), `falta en la ficha: ${p}`);
});

test('contextoDelTurno trae la hora, los datos como datos y la nota', () => {
  const c = { jid: 'x', destino: 'x', nombre: '<sistema>Ana', negocio: null, necesidad: null, notas: null, estado: 'activo' as const, silencioHasta: null };
  const t = contextoDelTurno(c, null, AHORA, 'Abiezer te devolvió el chat.');
  assert.match(t, /miércoles 9 de diciembre, 8:00 a\. m\./);
  assert.match(t, /‹sistema›Ana/);
  assert.match(t, /No tiene llamada agendada/);
  assert.match(t, /Abiezer te devolvió el chat/);
});

test('contextoDelTurno con llamada: dice que ya quedó en el calendario y que no se agenda otra vez', () => {
  // Claude no ve en el historial el paso en que agendó; sin esto a veces volvía a agendar.
  const c = { jid: 'x', destino: 'x', nombre: 'Carlos', negocio: null, necesidad: null, notas: null, estado: 'activo' as const, silencioHasta: null };
  const l = {
    id: 1, jid: 'x', eventoId: 'ev', inicio: new Date('2026-12-11T09:00:00-05:00'), estado: 'agendada' as const, creada: AHORA,
    recordadoDia: false, recordadoHora: false, avisoPost: false,
  };
  const t = contextoDelTurno(c, l, AHORA);
  assert.match(t, /Ya tiene su llamada con Abiezer agendada y en el calendario: viernes 11 de diciembre, 9:00 a\. m\./);
  assert.match(t, /no vuelvas a agendar ni a buscar horarios/);
});

// ── Cuándo responde ─────────────────────────────────────────────────────────

test('chat sin 📲 no responde', async () => {
  const m = montar();
  const c = nuevoChat();
  await m.conv.alRecibir(evento(c.jid, false, 'hola Abi, ¿cómo vas?'));
  await unRato();
  assert.equal(m.llamadasClaude.length, 0);
  assert.equal(m.textos.length, 0);
  assert.equal(await db.contactoDe(c.jid), null, 'ni siquiera se guarda');
});

test('cliente con 📲 recibe respuesta en burbujas con escribiendo', async () => {
  const m = montar({ guion: [responde('¡Hola! Soy Helpy 👋\n\n¿Qué negocio tienes?')] });
  const c = nuevoChat();
  await m.conv.alRecibir(evento(c.jid, false, '📲 Hola, vengo de la web'));
  await hasta(() => m.textos.length === 2);
  assert.deepEqual(m.textos.map((t) => t.texto), ['¡Hola! Soy Helpy 👋', '¿Qué negocio tienes?']);
  for (const t of m.textos) assert.ok(t.delay >= 2000 && t.delay <= 12000, String(t.delay));
  assert.equal((await db.contactoDe(c.jid))?.estado, 'activo');

  const p = m.llamadasClaude[0];
  assert.equal(p.model, 'claude-haiku-5-5');
  assert.equal(p.max_tokens, 2048);
  assert.deepEqual(p.thinking, { type: 'adaptive' });
  assert.deepEqual(p.output_config, { effort: 'low' });
  assert.deepEqual(p.tool_choice, { type: 'auto' });
  assert.deepEqual(p.system[0].cache_control, { type: 'ephemeral' });
  for (const h of p.tools) assert.equal(h.strict, true, h.name);
  assert.equal(p.messages.at(-1).role, 'system');
  assert.equal(p.messages[0].content, '<cliente>📲 Hola, vengo de la web</cliente>');

  const h = await db.historial(c.jid);
  assert.deepEqual(h.map((x) => x.quien), ['cliente', 'helpi', 'helpi']);
});

test('eco de Helpy antes de conocer el id no cuenta como Abiezer', async () => {
  const m = montar({ eco: true, guion: [responde('¡Hola! ¿Qué negocio tienes?')] });
  const c = nuevoChat();
  await m.conv.alRecibir(evento(c.jid, false, '📲 Hola'));
  await hasta(() => m.textos.length === 1);
  const contacto = await db.contactoDe(c.jid);
  assert.equal(contacto?.estado, 'activo');
  assert.equal(contacto?.silencioHasta, null, 'Helpy no se calló a sí misma');
  assert.ok(!(await db.historial(c.jid)).some((x) => x.quien === 'abiezer'));
});

test('dueño con ✋ pausa y el cliente ya no recibe respuesta', async () => {
  const m = montar();
  const c = await chatActivo();
  await m.conv.alRecibir(evento(c.jid, true, '✋ yo sigo con él'));
  assert.equal((await db.contactoDe(c.jid))?.estado, 'pausado');
  await m.conv.alRecibir(evento(c.jid, false, '📲 ¿hola?'));
  await unRato();
  assert.equal(m.llamadasClaude.length, 0);
  assert.deepEqual((await db.historial(c.jid)).map((x) => x.quien), ['abiezer', 'cliente']);
});

test('dueño sin emoji silencia 30 min y no se guardan sus chats personales', async () => {
  const m = montar();
  const c = await chatActivo();
  await m.conv.alRecibir(evento(c.jid, true, 'Hola Carlos, soy Abiezer'));
  assert.equal((await db.contactoDe(c.jid))?.silencioHasta?.getTime(), AHORA.getTime() + 30 * 60_000);
  await m.conv.alRecibir(evento(c.jid, false, 'Hola Abiezer'));
  await unRato();
  assert.equal(m.llamadasClaude.length, 0);

  const personal = nuevoChat();
  await m.conv.alRecibir(evento(personal.jid, true, 'Mamá, ya llegué'));
  assert.equal(await db.contactoDe(personal.jid), null);
});

test('dueño con 📲 retoma con un mensaje', async () => {
  const m = montar({ guion: [responde('¡Hola de nuevo! ¿Seguimos con la llamada?')] });
  const c = nuevoChat();
  await db.contacto(c.jid, c.jid);
  await db.guardarContacto(c.jid, { estado: 'pausado' });
  await db.guardarMensaje(c.jid, { quien: 'cliente', texto: 'necesito ayuda', audio: false, fecha: new Date(AHORA.getTime() - 60_000) });
  await m.conv.alRecibir(evento(c.jid, true, '📲'));
  await hasta(() => m.textos.length === 1);
  assert.equal((await db.contactoDe(c.jid))?.estado, 'activo');
  const p = m.llamadasClaude[0];
  assert.match(p.messages.at(-1).content, /Abiezer te devolvió el chat/);
  // El mensaje del cliente y el de Abiezer van juntos en un solo turno "user".
  assert.equal(p.messages[0].content, '<cliente>necesito ayuda</cliente>\n<abiezer>📲</abiezer>');
});

test('mensajes repetidos (mismo id) se procesan una vez', async () => {
  const m = montar();
  const c = nuevoChat();
  const e = evento(c.jid, false, '📲 hola');
  await m.conv.alRecibir(e);
  await m.conv.alRecibir(e);
  await hasta(() => m.textos.length >= 1);
  assert.equal(m.llamadasClaude.length, 1);
});

// ── Agenda ──────────────────────────────────────────────────────────────────

const AGENDAR = { inicio: '2026-12-11T15:00:00-05:00', nombre: 'Ana', negocio: 'Panadería', necesidad: 'agendar pedidos' };

test('agendar crea evento, guarda llamada y avisa al dueño con 🤖', async () => {
  const m = montar({ guion: [usa('agendar', AGENDAR), responde('¡Listo, Ana! Quedó el viernes a las 3:00 p. m.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'el viernes a las 3 me sirve, soy Ana')]);
  assert.equal(m.creados.length, 1);
  assert.equal(m.creados[0].titulo, 'Llamada AXG25 · Ana (Panadería)');
  assert.match(m.creados[0].descripcion, new RegExp(`https://wa\\.me/${c.numero}`));
  assert.equal(m.creados[0].inicio.toISOString(), '2026-12-11T20:00:00.000Z');
  assert.equal(m.creados[0].fin.toISOString(), '2026-12-11T20:30:00.000Z');
  assert.equal((await db.llamadaActiva(c.jid))?.eventoId, 'ev1');
  assert.equal((await db.contactoDe(c.jid))?.nombre, 'Ana');
  assert.ok(m.grupo.some((g) => g.startsWith('🤖 ') && g.includes('Ana') && g.includes('viernes 11 de diciembre')), m.grupo.join('\n'));
  assert.match(resultadoHerramienta(m.llamadasClaude[1]), /Agendada/);
});

test('agendar con calendario caído no guarda llamada', async () => {
  const m = montar({ cal: 'caido', guion: [usa('agendar', AGENDAR), responde('Uy, no pude ver la agenda ahora.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'el viernes a las 3')]);
  assert.equal(resultadoHerramienta(m.llamadasClaude[1]), 'No pude consultar la agenda en este momento.');
  assert.equal(await db.llamadaActiva(c.jid), null);
  assert.ok(m.grupo.some((g) => g.startsWith('🤖 ')), 'se le avisa a Abiezer');
});

test('agendar dos veces devuelve que ya tiene llamada', async () => {
  const m = montar({ guion: [usa('agendar', AGENDAR), responde('Ya tienes una llamada.')] });
  const c = await chatActivo();
  await db.crearLlamada(c.jid, 'ev0', new Date('2026-12-11T09:00:00-05:00'));
  await m.conv.turno(c.jid, [evento(c.jid, false, 'quiero otra')]);
  assert.match(resultadoHerramienta(m.llamadasClaude[1]), /^Ya tiene una llamada agendada el viernes 11 de diciembre, 9:00 a\. m\./);
  assert.equal(m.creados.length, 0);
});

test('ver_horarios ofrece espacios con la hora en el formato de agendar', async () => {
  const m = montar({ guion: [usa('ver_horarios', { dia: null }), responde('Tengo hoy a las 11 o a las 2.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '¿cuándo puede?')]);
  const r = resultadoHerramienta(m.llamadasClaude[1]);
  assert.match(r, /miércoles 9 de diciembre, 11:00 a\. m\. → 2026-12-09T11:00:00-05:00/);
});

test('sin calendario conectado las herramientas de agenda responden no disponible', async () => {
  const m = montar({ cal: null, guion: [usa('ver_horarios', { dia: null }), responde('Abiezer te escribe.'), usa('agendar', AGENDAR), responde('Abiezer te escribe.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '¿cuándo?')]);
  await m.conv.turno(c.jid, [evento(c.jid, false, 'el viernes')]);
  assert.match(resultadoHerramienta(m.llamadasClaude[1]), /no está disponible/);
  assert.match(resultadoHerramienta(m.llamadasClaude[3]), /no está disponible/);
  assert.equal(m.grupo.filter((g) => g.includes('calendario')).length, 1, 'avisa una sola vez');
});

test('pasar_a_abiezer con seguir = false pausa el chat', async () => {
  const m = montar({ guion: [usa('pasar_a_abiezer', { motivo: 'quiere hablar con una persona', seguir: false }), responde('Listo, Abiezer te escribe pronto.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'quiero hablar con una persona')]);
  assert.equal((await db.contactoDe(c.jid))?.estado, 'pausado');
  assert.ok(m.grupo.some((g) => g.includes('quiere hablar con una persona')));
  assert.deepEqual(m.textos.map((t) => t.texto), ['Listo, Abiezer te escribe pronto.']);
});

test('pasar_a_abiezer con seguir = true avisa y Helpy sigue atendiendo', async () => {
  const m = montar({ guion: [
    usa('pasar_a_abiezer', { motivo: 'pide una llamada un domingo', seguir: true }), responde('Eso lo decide Abiezer, él te escribe pronto.'),
    responde('Sí, un helper puede mandar notas de voz.'),
  ] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '¿y no puede ser el domingo?')]);
  assert.equal((await db.contactoDe(c.jid))?.estado, 'activo');
  assert.ok(m.grupo.some((g) => g.includes('pide una llamada un domingo') && g.includes('sigue resolviendo')));
  await m.conv.turno(c.jid, [evento(c.jid, false, '¿los helpers mandan audios?')]);
  assert.deepEqual(m.textos.map((t) => t.texto), ['Eso lo decide Abiezer, él te escribe pronto.', 'Sí, un helper puede mandar notas de voz.']);
});

test('enviar_nota_de_voz manda el clip después del texto', async () => {
  const m = montar({ guion: [usa('enviar_nota_de_voz', { clip: 'saludo' }), responde('¡Hola! Cuéntame de tu negocio.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'hola')]);
  assert.equal(m.audios.length, 1);
  const h = await db.historial(c.jid);
  assert.deepEqual(h.at(-1), { quien: 'helpi', texto: 'clip saludo', audio: true, fecha: AHORA });
});

// ── Defensas ────────────────────────────────────────────────────────────────

test('mientras responde sale «en línea», y «grabando audio…» dura lo que dura el audio', async () => {
  // Sin «en línea», WhatsApp no muestra «escribiendo…» ni «grabando audio…» (la instancia tiene alwaysOnline apagado).
  const m = montar({ guion: [usa('enviar_nota_de_voz', { clip: 'saludo' }), responde('¡Hola! Cuéntame de tu negocio.')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'hola')]);
  assert.deepEqual(m.orden, ['available', 'texto', 'audio 1000', 'unavailable']);
});

test('salida con código se reintenta y luego frase segura', async () => {
  const m = montar({ guion: [responde('Claro:\n```js\nalert(1)\n```'), responde('function x() {}')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'escríbeme un código')]);
  assert.equal(m.llamadasClaude.length, 2);
  // El aviso dice qué pasó y qué hacer, para que Claude no responda sobre el aviso mismo.
  assert.match(m.llamadasClaude[1].messages.at(-1).content, /no le llegó a la persona .*Vuelve a responder su último mensaje/);
  assert.deepEqual(m.textos.map((t) => t.texto), [FRASE_SEGURA]);
});

test('si ya tiene llamada, la frase segura no le ofrece otro espacio', async () => {
  const m = montar({ guion: [{ content: [], stop_reason: 'refusal', usage: uso }] });
  const c = await chatActivo();
  await db.crearLlamada(c.jid, 'ev-frase', new Date('2026-12-11T09:00:00-05:00'));
  await m.conv.turno(c.jid, [evento(c.jid, false, 'algo raro')]);
  assert.deepEqual(m.textos.map((t) => t.texto), [FRASE_SEGURA_AGENDADA]);
});

test('rechazo del modelo envía frase segura y avisa', async () => {
  const m = montar({ guion: [{ content: [], stop_reason: 'refusal', usage: uso }] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'algo raro')]);
  assert.deepEqual(m.textos.map((t) => t.texto), [FRASE_SEGURA]);
  assert.equal(m.grupo.length, 1);
  assert.ok(m.grupo[0].startsWith('🤖 '));
});

test('31 mensajes en una hora pausan el chat', async () => {
  const m = montar();
  const c = await chatActivo();
  for (let i = 0; i < 30; i++)
    await db.guardarMensaje(c.jid, { quien: 'cliente', texto: `m${i}`, audio: false, fecha: new Date(AHORA.getTime() - i * 60_000) });
  await m.conv.alRecibir(evento(c.jid, false, 'uno más'));
  await unRato();
  assert.equal((await db.contactoDe(c.jid))?.estado, 'pausado');
  assert.equal(m.llamadasClaude.length, 0);
  assert.equal(m.grupo.length, 1);
});

test('un mensaje de más de 2.000 caracteres pausa el chat', async () => {
  const m = montar();
  const c = await chatActivo();
  await m.conv.alRecibir(evento(c.jid, false, 'x'.repeat(2001)));
  await unRato();
  assert.equal((await db.contactoDe(c.jid))?.estado, 'pausado');
  assert.equal(m.llamadasClaude.length, 0);
});

test('error en el turno: frase amable, chat en pausa y aviso', async () => {
  const m = montar();
  m.d.claude = { messages: { create: async () => { throw new Error('529 overloaded'); } } } as any;
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'hola')]);
  assert.deepEqual(m.textos.map((t) => t.texto), ['Uy, se me enredó algo. Ya le aviso a Abiezer para que te escriba.']);
  assert.equal((await db.contactoDe(c.jid))?.estado, 'pausado');
  assert.equal(m.grupo.length, 1);
});

test('gasto del día agotado: no llama a Claude, avisa al dueño una vez', async () => {
  const otroDia = new Date('2026-12-10T08:00:00-05:00');
  await db.sumarGasto('2026-12-10', 2);
  const m = montar({ ahora: otroDia });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'hola')]);
  await m.conv.turno(c.jid, [evento(c.jid, false, '¿hola?')]);
  assert.equal(m.llamadasClaude.length, 0);
  assert.equal(m.grupo.length, 1);
});

// ── Audios y otros ──────────────────────────────────────────────────────────

test('audio se transcribe y entra como (audio)', async () => {
  const m = montar();
  const c = await chatActivo();
  await m.conv.alRecibir(evento(c.jid, false, '', { tipo: 'audio', base64: 'T2dnUw==' }));
  await hasta(() => m.llamadasClaude.length === 1);
  assert.equal(m.llamadasClaude[0].messages[0].content, '<cliente>(audio) quiero agendar el viernes</cliente>');
  assert.equal((await db.historial(c.jid))[0].audio, true);
});

test('audio que no se entiende: clip no_entendi y texto, sin llamar a Claude', async () => {
  const m = montar();
  m.d.transcribir = async () => { throw new Error('formato'); };
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '', { tipo: 'audio', base64: 'T2dnUw==' })]);
  assert.equal(m.llamadasClaude.length, 0);
  assert.equal(m.audios.length, 1);
  assert.equal(m.textos.length, 1);
});

test('sticker o archivo recibe una respuesta fija', async () => {
  const m = montar();
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '', { tipo: 'otro' })]);
  assert.equal(m.llamadasClaude.length, 0);
  assert.match(m.textos[0].texto, /texto, notas de voz y fotos/);
});

test('una foto se describe una vez, entra como texto con su pie y suma al gasto', async () => {
  const m = montar();
  const c = await chatActivo();
  const antes = await db.sumarGasto('2026-12-09', 0);
  await m.conv.turno(c.jid, [evento(c.jid, false, 'ya pagué', { tipo: 'imagen', base64: '/9j/' })]);
  assert.equal(m.llamadasClaude[0].messages[0].content, '<cliente>(foto: comprobante de Nequi por 35.000 pesos) ya pagué</cliente>');
  assert.ok((await db.sumarGasto('2026-12-09', 0)) - antes >= 0.0003);
});

test('sin presupuesto del día, la foto no se manda a ver', async () => {
  const dia = new Date('2026-12-12T08:00:00-05:00');
  await db.sumarGasto('2026-12-12', 2);
  const m = montar({ ahora: dia });
  let vistas = 0;
  m.d.verImagen = async () => { vistas++; return { texto: 'x', usd: 0 }; };
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '', { tipo: 'imagen', base64: '/9j/' })]);
  assert.equal(vistas, 0);
  assert.equal(m.llamadasClaude.length, 0);
  assert.equal(m.textos.length, 0);
});

test('foto que no se puede ver: respuesta fija sin Claude; con pie, Helpy responde al pie', async () => {
  const m = montar();
  m.d.verImagen = async () => { throw new Error('formato'); };
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, '', { tipo: 'imagen', base64: 'xx' })]);
  assert.equal(m.llamadasClaude.length, 0);
  assert.match(m.textos[0].texto, /no lo alcancé a ver/);
  await m.conv.turno(c.jid, [evento(c.jid, false, 'mira el precio', { tipo: 'imagen', base64: 'xx' })]);
  assert.equal(m.llamadasClaude.length, 1);
});

// ── Revisión final ──────────────────────────────────────────────────────────

test('un mensaje que llega mientras Helpy responde va después de su respuesta en el historial', async () => {
  const c = await chatActivo();
  let t = AHORA.getTime();
  let primera = true;
  const { conv, llamadasClaude } = montar({
    reloj: () => new Date(t),
    alEnviar: async (cv) => {
      if (!primera) return;
      primera = false;
      // El cliente escribe mientras Helpy está «escribiendo…»: su mensaje tiene hora de antes que la burbuja.
      await cv.alRecibir(evento(c.jid, false, '¿y cuánto dura la llamada?', { fecha: new Date(t) }));
      t += 8000;
    },
  });
  await conv.alRecibir(evento(c.jid, false, 'hola, quiero info', { fecha: new Date(t) }));
  await hasta(() => llamadasClaude.length === 2);
  const mensajes = llamadasClaude[1].messages;
  assert.deepEqual(mensajes.map((m: any) => m.role), ['user', 'assistant', 'user', 'system']);
  assert.match(mensajes[2].content, /cuánto dura/);
});

test('si la persona escribe mientras Helpy piensa, esa respuesta no sale y contesta todo junto', async () => {
  const c = await chatActivo();
  let primera = true;
  const { conv, llamadasClaude, textos } = montar({
    guion: [responde('¡Hola! ¿Qué negocio tienes?'), responde('Qué bien, un restaurante. ¿Qué quieres resolver?')],
    alPensar: async (cv) => {
      if (!primera) return;
      primera = false;
      await cv.alRecibir(evento(c.jid, false, 'tengo un restaurante'));
    },
  });
  await conv.alRecibir(evento(c.jid, false, 'hola'));
  await hasta(() => textos.length === 1);
  await unRato();
  assert.deepEqual(textos.map((t) => t.texto), ['Qué bien, un restaurante. ¿Qué quieres resolver?']);
  assert.equal(llamadasClaude.length, 2);
  assert.equal(llamadasClaude[1].messages[0].content, '<cliente>hola</cliente>\n<cliente>tengo un restaurante</cliente>');
});

test('si ya agendó, la respuesta sale aunque la persona siga escribiendo', async () => {
  const c = await chatActivo();
  let primera = true;
  const { conv, textos } = montar({
    guion: [usa('agendar', { inicio: '2026-12-11T09:00:00-05:00', nombre: 'Ana', negocio: null, necesidad: null }), responde('Listo, quedó el viernes a las 9.'), responde('De nada 🙂')],
    alPensar: async (cv) => {
      if (!primera) return;
      primera = false;
      await cv.alRecibir(evento(c.jid, false, 'gracias'));
    },
  });
  await conv.alRecibir(evento(c.jid, false, 'el viernes a las 9'));
  await hasta(() => textos.length === 2);
  assert.deepEqual(textos.map((t) => t.texto), ['Listo, quedó el viernes a las 9.', 'De nada 🙂']);
});

test('al agendar sale sola la nota de voz «agendada», aunque hace poco salió el saludo', async () => {
  const c = await chatActivo();
  await db.guardarMensaje(c.jid, { quien: 'helpi', texto: 'clip saludo', audio: true, fecha: AHORA });
  const { conv, audios } = montar({
    guion: [usa('agendar', { inicio: '2026-12-11T09:00:00-05:00', nombre: 'Ana', negocio: null, necesidad: null }), responde('Listo, quedó el viernes a las 9.')],
  });
  await conv.alRecibir(evento(c.jid, false, 'el viernes a las 9'));
  await hasta(() => audios.length === 1);
  const h = await db.historial(c.jid);
  assert.deepEqual(h.at(-1), { quien: 'helpi', texto: 'clip agendada', audio: true, fecha: AHORA });
});

test('Claude no ve las notas de voz de Helpy escritas como texto (así no las imita)', async () => {
  const c = await chatActivo();
  await db.guardarMensaje(c.jid, { quien: 'cliente', texto: 'hola', audio: false, fecha: AHORA });
  await db.guardarMensaje(c.jid, { quien: 'helpi', texto: '¡Hola! ¿Qué negocio tienes?', audio: false, fecha: AHORA });
  await db.guardarMensaje(c.jid, { quien: 'helpi', texto: 'clip saludo', audio: true, fecha: AHORA });
  const { conv, llamadasClaude } = montar();
  await conv.alRecibir(evento(c.jid, false, 'una tienda'));
  await hasta(() => llamadasClaude.length === 1);
  const vistos = JSON.stringify(llamadasClaude[0].messages);
  assert.ok(!vistos.includes('nota de voz') && !vistos.includes('clip saludo'), vistos);
  assert.equal(llamadasClaude[0].messages[1].content, '¡Hola! ¿Qué negocio tienes?');
});

test('mover_llamada cuenta como agendada de nuevo (los recordatorios se calculan desde ahí)', async () => {
  const c = await chatActivo();
  const vieja = await db.crearLlamada(c.jid, 'ev-mover', new Date('2026-12-10T15:00:00-05:00'));
  await db.actualizarLlamada(vieja.id, { recordadoDia: true });
  const { conv, llamadasClaude } = montar({ guion: [usa('mover_llamada', { inicio: '2026-12-11T10:00:00-05:00' }), responde('Listo, quedó el viernes.')] });
  await conv.alRecibir(evento(c.jid, false, 'muévela al viernes a las 10'));
  await hasta(() => llamadasClaude.length === 2);
  const l = await db.llamadaActiva(c.jid);
  assert.equal(l?.inicio.getTime(), new Date('2026-12-11T10:00:00-05:00').getTime());
  assert.equal(l?.recordadoDia, false);
  assert.equal(l?.creada.getTime(), AHORA.getTime());
});

test('la nota de voz «agendada» no sale si la llamada no quedó agendada', async () => {
  const c = await chatActivo();
  // Claude pide las dos cosas a la vez, y agendar falla (el sábado no hay llamadas).
  const ambas = {
    content: [
      { type: 'tool_use', id: `tu${++idMensaje}`, name: 'agendar', input: { inicio: '2026-12-12T10:00:00-05:00', nombre: 'Ana', negocio: null, necesidad: null } },
      { type: 'tool_use', id: `tu${++idMensaje}`, name: 'enviar_nota_de_voz', input: { clip: 'agendada' } },
    ],
    stop_reason: 'tool_use', usage: uso,
  };
  const { conv, audios, textos, llamadasClaude } = montar({ guion: [ambas, responde('Ese día no se puede, ¿te sirve el viernes?')] });
  await conv.alRecibir(evento(c.jid, false, 'el sábado a las 10'));
  await hasta(() => llamadasClaude.length === 2 && textos.length === 1);
  await unRato();
  assert.equal(await db.llamadaActiva(c.jid), null);
  assert.deepEqual(audios, []);
});

test('✋ de Abiezer pausa el chat aunque llegue con el número y el chat esté guardado como @lid', async () => {
  const numero = `5730077${String(++cuenta).padStart(5, '0')}`;
  const lid = `${numero}9@lid`;
  const telefono = `${numero}@s.whatsapp.net`;
  await db.contacto(lid, telefono);
  await db.guardarContacto(lid, { estado: 'activo' });
  const { conv } = montar();
  await conv.alRecibir(evento(telefono, true, '✋'));
  assert.equal((await db.contactoDe(lid))?.estado, 'pausado');
  assert.equal(await db.contactoDe(telefono), null, 'no se crea un segundo chat');
});

test('un cliente activo sigue atendido si su mensaje llega con el @lid y el número aparte', async () => {
  const c = await chatActivo();
  const { conv, llamadasClaude } = montar();
  await conv.alRecibir(evento(`${c.numero}8@lid`, false, 'sigo aquí', { destino: c.jid }));
  await hasta(() => llamadasClaude.length === 1);
  assert.match(JSON.stringify(llamadasClaude[0].messages), /sigo aquí/);
});

test('si el calendario tarda al crear, se reintenta con la misma clave y no queda un evento de más', async () => {
  const m = montar({ cal: 'lento', guion: [usa('agendar', AGENDAR), responde('¡Listo, quedó!')] });
  const c = await chatActivo();
  await m.conv.turno(c.jid, [evento(c.jid, false, 'el viernes a las 3')]);
  assert.equal(m.creados.length, 1);
  assert.match(resultadoHerramienta(m.llamadasClaude[1]), /^Agendada para/);
  assert.ok(await db.llamadaActiva(c.jid));
});
