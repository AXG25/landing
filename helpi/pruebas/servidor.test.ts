// Pruebas del servidor HTTP (por donde llegan los avisos de Evolution) y del
// "tick", la revisión de cada minuto de recordatorios y cierres de llamadas.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { PGlite } from '@electric-sql/pglite';
import { crearServidor } from '../src/servidor.ts';
import { tick } from '../src/recordatorios.ts';
import { crearDb } from '../src/db.ts';
import { NOMBRES_CLIPS } from '../src/clips.ts';
import type { Deps } from '../src/tipos.ts';

// ── Servidor ────────────────────────────────────────────────────────────────

const eventos: unknown[] = [];
const copias: string[] = [];
let base = '';
const sumidero = http.createServer((req, res) => {
  let cuerpo = '';
  req.on('data', (t) => (cuerpo += t));
  req.on('end', () => { copias.push(cuerpo); res.end('ok'); });
});
let servidor: http.Server;

before(async () => {
  await new Promise<void>((r) => sumidero.listen(0, r));
  servidor = crearServidor({
    alEvento: (c) => eventos.push(c),
    chatActivo: async (jid) => jid === '573001112233',
    reenviarA: `http://127.0.0.1:${(sumidero.address() as AddressInfo).port}/webhook`,
    limiteBytes: 1000,
  });
  await new Promise<void>((r) => servidor.listen(0, r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => { servidor.close(); sumidero.close(); });

async function hasta(cond: () => boolean) {
  for (let i = 0; i < 200 && !cond(); i++) await new Promise((r) => setTimeout(r, 5));
  assert.ok(cond(), 'no pasó a tiempo');
}

test('POST /evolution responde ok y reenvía copia', async () => {
  const cuerpo = JSON.stringify({ event: 'messages.upsert', data: { x: 1 } });
  const r = await fetch(`${base}/evolution`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: cuerpo });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'ok');
  await hasta(() => eventos.length === 1 && copias.length === 1);
  assert.deepEqual(eventos[0], { event: 'messages.upsert', data: { x: 1 } });
  assert.equal(copias[0], cuerpo, 'la copia para n8n va tal cual llegó');
});

test('POST /evolution con JSON roto responde ok y no hace nada', async () => {
  const antes = eventos.length;
  const r = await fetch(`${base}/evolution`, { method: 'POST', body: '{roto' });
  assert.equal(r.status, 200);
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(eventos.length, antes);
});

test('cuerpo demasiado grande: 413', async () => {
  const r = await fetch(`${base}/evolution`, { method: 'POST', body: 'x'.repeat(2000) });
  assert.equal(r.status, 413);
});

test('GET /salud', async () => {
  const r = await fetch(`${base}/salud`);
  assert.equal(await r.text(), 'ok');
});

test('GET /chat-activo', async () => {
  assert.deepEqual(await (await fetch(`${base}/chat-activo?jid=573001112233`)).json(), { activo: true });
  assert.deepEqual(await (await fetch(`${base}/chat-activo?jid=573009999999`)).json(), { activo: false });
});

test('ruta desconocida 404', async () => {
  assert.equal((await fetch(`${base}/otra`)).status, 404);
  assert.equal((await fetch(`${base}/evolution`)).status, 404); // GET no
});

// ── Tick ────────────────────────────────────────────────────────────────────

const pg = new PGlite();
const db = crearDb((sql, params) => pg.query(sql, params as any[]));
before(() => db.migrar());

const h = (s: string) => new Date(`${s}-05:00`);
let n = 0;

/** Deps con WhatsApp y calendario falsos. `evento` = lo que devuelve leer(). */
function montar(evento: { inicio: Date } | null | 'igual') {
  const textos: string[] = [];
  const audios: string[] = [];
  const grupo: string[] = [];
  const d: Deps = {
    db,
    evo: {
      async enviarTexto(destino, texto) { (destino === 'g@g.us' ? grupo : textos).push(texto); return `H${++n}`; },
      async enviarAudio(destino) { audios.push(destino); return `A${++n}`; },
      async marcarLeido() {},
      async base64DeMedia() { return ''; },
    },
    cal: {
      async ocupados() { return []; },
      async crear() { return 'ev'; },
      async mover() {},
      async cancelar() {},
      async leer(id) { return evento === 'igual' ? { inicio: llamadas.get(id)! } : evento; },
    },
    claude: {} as any,
    transcribir: async () => '',
    clips: Object.fromEntries(NOMBRES_CLIPS.map((c) => [c, { texto: `clip ${c}`, base64: 'QUJD' }])) as Deps['clips'],
    grupoAvisos: 'g@g.us',
    ahora: () => new Date(),
    recientes: new Map(),
    azar: () => 0.5,
  };
  return { d, textos, audios, grupo };
}
const llamadas = new Map<string, Date>();

async function llamadaDe(nombre: string, inicio: Date) {
  const jid = `57300${++n}@s.whatsapp.net`;
  await db.contacto(jid, jid);
  await db.guardarContacto(jid, { estado: 'activo', nombre });
  const l = await db.crearLlamada(jid, `ev-${jid}`, inicio);
  llamadas.set(l.eventoId, inicio);
  return { jid, l };
}

test('tick con evento borrado cancela sin recordar', async () => {
  const { jid } = await llamadaDe('Carlos', h('2026-12-10T15:00:00'));
  const m = montar(null);
  await tick(m.d, h('2026-12-10T14:00:00'));
  assert.equal(await db.llamadaActiva(jid), null);
  assert.equal((await db.ultimaLlamada(jid))?.estado, 'cancelada');
  assert.deepEqual(m.textos, []);
});

test('tick manda el recordatorio de 1 hora con su nota de voz, una sola vez', async () => {
  const { jid } = await llamadaDe('Carlos', h('2026-12-10T15:00:00'));
  const m = montar('igual');
  await tick(m.d, h('2026-12-10T14:00:00'));
  await tick(m.d, h('2026-12-10T14:01:00'));
  const mios = m.textos.filter((t) => t.startsWith('Carlos'));
  assert.deepEqual(mios, ['Carlos, en una hora te llama Abiezer por aquí 📞']);
  assert.equal(m.audios.filter((a) => a === jid).length, 1);
  assert.equal((await db.llamadaActiva(jid))?.recordadoHora, true);
});

test('tick sigue la hora si Abiezer movió el evento en su calendario', async () => {
  const { jid } = await llamadaDe('Luisa', h('2026-12-10T15:00:00'));
  const m = montar({ inicio: h('2026-12-10T17:00:00') });
  await tick(m.d, h('2026-12-10T14:00:00'));
  const l = await db.llamadaActiva(jid);
  assert.equal(l?.inicio.getTime(), h('2026-12-10T17:00:00').getTime());
  assert.equal(l?.recordadoHora, false, 'todavía no toca: la llamada ahora es a las 5');
  // Cuenta como agendada de nuevo ahora: no le llega un «mañana» el mismo día.
  assert.equal(l?.creada.getTime(), h('2026-12-10T14:00:00').getTime());
  assert.ok(!m.textos.some((t) => t.startsWith('Luisa')));
});

test('al terminar la llamada se pausa el chat y 10 min después se avisa a Abiezer', async () => {
  const { jid } = await llamadaDe('Marta', h('2026-12-10T15:00:00'));
  const m = montar('igual');
  await db.actualizarLlamada((await db.llamadaActiva(jid))!.id, { recordadoDia: true, recordadoHora: true });
  await tick(m.d, h('2026-12-10T15:30:00'));
  assert.equal((await db.contactoDe(jid))?.estado, 'pausado');
  assert.equal((await db.ultimaLlamada(jid))?.estado, 'terminada');
  // (la base de datos es compartida: otras llamadas de las 3 p. m. también avisan, por eso se filtra)
  const deMarta = () => m.grupo.filter((g) => g.includes('Marta'));
  assert.equal(deMarta().length, 0);
  await tick(m.d, h('2026-12-10T15:40:00'));
  await tick(m.d, h('2026-12-10T15:41:00'));
  assert.equal(deMarta().length, 1);
  assert.match(deMarta()[0], /^🤖 ¿Hablaste con Marta\? Si no se conectó, entra a su chat y manda 📲: Helpy le ofrece otro horario\. https:\/\/wa\.me\/57300\d+$/);
  assert.equal((await db.ultimaLlamada(jid))?.avisoPost, true);
});

test('db.estaActivo encuentra el chat por jid o por número', async () => {
  const { jid } = await llamadaDe('Pedro', h('2026-12-14T15:00:00'));
  const numero = jid.split('@')[0];
  assert.equal(await db.estaActivo(jid), true);
  assert.equal(await db.estaActivo(numero), true);
  await db.guardarContacto(jid, { estado: 'pausado' });
  assert.equal(await db.estaActivo(numero), false);
  assert.equal(await db.estaActivo('573000000000'), false);
});
