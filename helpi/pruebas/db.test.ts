// Pruebas de la base de datos, contra PGlite (un Postgres que corre en memoria).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { crearDb, type Consulta } from '../src/db.ts';

const pg = new PGlite();
const q: Consulta = (sql, params) => pg.query(sql, params as any[]);
const db = crearDb(q);
before(() => db.migrar());

test('migrar es idempotente', async () => {
  await db.migrar();
  await db.migrar();
});

test('contacto nuevo nace inactivo', async () => {
  assert.equal(await db.contactoDe('nuevo@s.whatsapp.net'), null);
  const c = await db.contacto('nuevo@s.whatsapp.net', 'nuevo@s.whatsapp.net');
  assert.deepEqual(c, {
    jid: 'nuevo@s.whatsapp.net', destino: 'nuevo@s.whatsapp.net', nombre: null, negocio: null,
    necesidad: null, notas: null, estado: 'inactivo', silencioHasta: null,
  });
});

test('guardarContacto cambia solo lo que se le pasa', async () => {
  await db.contacto('ana@s.whatsapp.net', 'ana@s.whatsapp.net');
  const hasta = new Date('2026-12-10T15:30:00Z');
  await db.guardarContacto('ana@s.whatsapp.net', { nombre: 'Ana', estado: 'activo', silencioHasta: hasta });
  await db.guardarContacto('ana@s.whatsapp.net', { negocio: 'Panadería' });
  const c = await db.contactoDe('ana@s.whatsapp.net');
  assert.equal(c?.nombre, 'Ana');
  assert.equal(c?.negocio, 'Panadería');
  assert.equal(c?.estado, 'activo');
  assert.equal(c?.silencioHasta?.getTime(), hasta.getTime());
});

test('el número real reemplaza al código @lid, pero no al revés', async () => {
  await db.contacto('123@lid', '123@lid');
  assert.equal((await db.contacto('123@lid', '573001112233@s.whatsapp.net')).destino, '573001112233@s.whatsapp.net');
  assert.equal((await db.contacto('123@lid', '123@lid')).destino, '573001112233@s.whatsapp.net');
});

test('historial devuelve los últimos n en orden', async () => {
  const jid = 'hist@s.whatsapp.net';
  for (let i = 1; i <= 5; i++)
    await db.guardarMensaje(jid, { quien: i % 2 ? 'cliente' : 'helpi', texto: `m${i}`, audio: false, fecha: new Date(Date.UTC(2026, 11, 10, 15, i)) });
  const h = await db.historial(jid, 3);
  assert.deepEqual(h.map((m) => m.texto), ['m3', 'm4', 'm5']);
  assert.deepEqual(h[0], { quien: 'cliente', texto: 'm3', audio: false, fecha: new Date(Date.UTC(2026, 11, 10, 15, 3)) });
});

test('contarDelCliente cuenta solo los mensajes del cliente desde una hora', async () => {
  assert.equal(await db.contarDelCliente('hist@s.whatsapp.net', new Date(Date.UTC(2026, 11, 10, 15, 2))), 2); // m3 y m5
});

test('una sola llamada activa', async () => {
  const jid = 'llama@s.whatsapp.net';
  assert.equal(await db.llamadaActiva(jid), null);
  const l = await db.crearLlamada(jid, 'ev1', new Date('2026-12-11T20:00:00Z'));
  assert.equal(l.estado, 'agendada');
  assert.equal(l.recordadoDia, false);
  assert.equal((await db.llamadaActiva(jid))?.eventoId, 'ev1');
  // La base de datos no deja tener dos llamadas agendadas a la vez.
  await assert.rejects(db.crearLlamada(jid, 'ev2', new Date('2026-12-14T20:00:00Z')));
  await db.actualizarLlamada(l.id, { estado: 'cancelada' });
  assert.equal(await db.llamadaActiva(jid), null);
  assert.equal((await db.ultimaLlamada(jid))?.estado, 'cancelada');
  assert.equal(await db.ultimaLlamada('nadie@s.whatsapp.net'), null);
});

test('llamadasPorRevisar: agendadas y terminadas sin aviso', async () => {
  const a = await db.crearLlamada('rev1@s.whatsapp.net', 'e1', new Date('2026-12-11T20:00:00Z'));
  const b = await db.crearLlamada('rev2@s.whatsapp.net', 'e2', new Date('2026-12-11T21:00:00Z'));
  const c = await db.crearLlamada('rev3@s.whatsapp.net', 'e3', new Date('2026-12-11T22:00:00Z'));
  await db.actualizarLlamada(b.id, { estado: 'terminada', recordadoHora: true });
  await db.actualizarLlamada(c.id, { estado: 'terminada', avisoPost: true });
  const ids = (await db.llamadasPorRevisar()).map((l) => l.id);
  assert.ok(ids.includes(a.id) && ids.includes(b.id) && !ids.includes(c.id));
});

test('sumarGasto acumula por día', async () => {
  assert.equal(await db.sumarGasto('2026-12-10', 0.25), 0.25);
  assert.equal(await db.sumarGasto('2026-12-10', 0.5), 0.75);
  assert.equal(await db.sumarGasto('2026-12-11', 0.1), 0.1);
});

test('esEnviado', async () => {
  assert.equal(await db.esEnviado('WA1'), false);
  await db.marcarEnviado('WA1');
  await db.marcarEnviado('WA1'); // repetir no falla
  assert.equal(await db.esEnviado('WA1'), true);
});

test('un texto con comillas no rompe nada', async () => {
  await db.guardarMensaje('x@s.whatsapp.net', { quien: 'cliente', texto: "'); DROP TABLE mensajes; --", audio: false, fecha: new Date() });
  assert.equal((await db.historial('x@s.whatsapp.net'))[0].texto, "'); DROP TABLE mensajes; --");
});
