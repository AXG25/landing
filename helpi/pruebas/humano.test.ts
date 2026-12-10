// Pruebas del ritmo humano: cuánto "escribe" Helpy y cómo agrupa los mensajes.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { msEscribiendo, msGrabando, Cola } from '../src/humano.ts';
import type { Entrante } from '../src/tipos.ts';

const vaciar = () => new Promise((r) => setImmediate(r)); // deja correr las promesas pendientes
const m = (id: string) => ({ id, jid: 'c@s.whatsapp.net', texto: id }) as Entrante;
const ids = (lote: Entrante[]) => lote.map((e) => e.id);

test('msGrabando: «grabando audio…» dura lo que dura la nota de voz', () => {
  // Los mp3 son de 32 kbps: 32 000 bytes son 8 segundos de audio.
  assert.equal(msGrabando(Buffer.alloc(32_000).toString('base64')), 8000);
  // El saludo de verdad dura 7,7 s (medido con ffprobe).
  const saludo = msGrabando(readFileSync(new URL('../voz/saludo.mp3', import.meta.url)).toString('base64'));
  assert.ok(saludo > 7500 && saludo < 8000, `el saludo dio ${saludo} ms`);
});

test('msEscribiendo: mínimo 2 s, máximo 12 s, ±15 % al azar', () => {
  assert.equal(msEscribiendo('hola', () => 0.5), 2000);
  assert.equal(msEscribiendo('x'.repeat(200), () => 0.5), 12000);
  assert.equal(msEscribiendo('x'.repeat(30), () => 0.5), 6000);   // 30 letras a 5 por segundo
  assert.equal(msEscribiendo('x'.repeat(30), () => 0), 5100);     // −15 %
  assert.equal(msEscribiendo('x'.repeat(30), () => 1), 6900);     // +15 %
});

test('ráfaga de 3 mensajes con pausas de 20 s produce un solo lote (espera 25 s)', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lotes: string[][] = [];
  const cola = new Cola(async (_jid, lote) => { lotes.push(ids(lote)); });
  cola.encolar('c', m('a'));
  t.mock.timers.tick(20_000);            // hay gente que escribe despacio en el celular
  cola.encolar('c', m('b'));
  t.mock.timers.tick(24_999);
  cola.encolar('c', m('c'));
  t.mock.timers.tick(24_999);
  assert.deepEqual(lotes, []);           // nadie ha dejado de escribir 25 s todavía
  t.mock.timers.tick(1);
  await vaciar();
  assert.deepEqual(lotes, [['a', 'b', 'c']]);
});

test('tienePendientes dice si la persona escribió mientras Helpy respondía', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const visto: boolean[] = [];
  let terminar = () => {};
  const cola: Cola = new Cola(async (jid) => {
    visto.push(cola.tienePendientes(jid));
    await new Promise<void>((r) => { terminar = r; });
    visto.push(cola.tienePendientes(jid));
  });
  cola.encolar('c', m('a'));
  t.mock.timers.tick(25_000);
  await vaciar();
  cola.encolar('c', m('b'));             // llega mientras Helpy piensa
  terminar();
  await vaciar();
  assert.deepEqual(visto, [false, true]);
  assert.equal(cola.tienePendientes('otro'), false);
});

test('mensajes que llegan durante un turno van al siguiente turno', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lotes: string[][] = [];
  const terminar: Array<() => void> = [];
  let enCurso = 0;
  let maximo = 0;
  const cola = new Cola(async (_jid, lote) => {
    enCurso++; maximo = Math.max(maximo, enCurso);
    lotes.push(ids(lote));
    await new Promise<void>((r) => terminar.push(r));  // el turno dura hasta que la prueba diga
    enCurso--;
  });

  cola.encolar('c', m('a'));
  t.mock.timers.tick(25_000);
  await vaciar();
  assert.deepEqual(lotes, [['a']]);      // empezó el primer turno

  cola.encolar('c', m('b'));             // llegan mientras Helpy está respondiendo
  cola.encolar('c', m('c'));
  t.mock.timers.tick(25_000);            // ya pasaron 25 s, pero el turno sigue
  await vaciar();
  assert.equal(lotes.length, 1);         // no arranca un segundo turno encima del primero

  terminar[0]();
  await vaciar();
  assert.deepEqual(lotes, [['a'], ['b', 'c']]);  // arranca apenas termina el primero
  terminar[1]();
  await vaciar();
  assert.equal(maximo, 1);
});

test('si el turno termina antes, el siguiente espera 25 s desde el último mensaje', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lotes: string[][] = [];
  let terminar = () => {};
  const cola = new Cola(async (_jid, lote) => {
    lotes.push(ids(lote));
    await new Promise<void>((r) => { terminar = r; });
  });
  cola.encolar('c', m('a'));
  t.mock.timers.tick(25_000);
  await vaciar();
  cola.encolar('c', m('b'));
  t.mock.timers.tick(1000);
  terminar();
  await vaciar();
  assert.deepEqual(lotes, [['a']]);      // 'b' llegó hace 1 s: todavía se espera
  t.mock.timers.tick(24_000);
  await vaciar();
  assert.deepEqual(lotes, [['a'], ['b']]);
});

test('chats distintos van por separado', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lotes: string[] = [];
  const cola = new Cola(async (jid, lote) => { lotes.push(`${jid}:${ids(lote).join()}`); });
  cola.encolar('uno', m('a'));
  t.mock.timers.tick(3000);
  cola.encolar('dos', m('b'));
  t.mock.timers.tick(22_000);
  await vaciar();
  assert.deepEqual(lotes, ['uno:a']);
  t.mock.timers.tick(3000);
  await vaciar();
  assert.deepEqual(lotes, ['uno:a', 'dos:b']);
});

test('un error en un turno no traba la cola de ese chat', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const errores = mock.method(console, 'error', () => {});
  const lotes: string[][] = [];
  const cola = new Cola(async (_jid, lote) => {
    lotes.push(ids(lote));
    if (lote[0].id === 'a') throw new Error('falló');
  });
  cola.encolar('c', m('a'));
  t.mock.timers.tick(25_000);
  await vaciar();
  cola.encolar('c', m('b'));
  t.mock.timers.tick(25_000);
  await vaciar();
  assert.deepEqual(lotes, [['a'], ['b']]);
  assert.equal(errores.mock.callCount(), 1);
  errores.mock.restore();
});
