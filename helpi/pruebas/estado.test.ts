// Pruebas de decidir(): cuándo habla Helpi en un chat (tabla de la sección 1 del diseño).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decidir } from '../src/estado.ts';

const ahora = new Date('2026-12-10T15:00:00Z');
const en = (min: number) => new Date(ahora.getTime() + min * 60_000);
const chat = (estado: 'inactivo' | 'activo' | 'pausado', silencioHasta: Date | null = null) => ({ estado, silencioHasta });
const cliente = (texto: string) => ({ quien: 'cliente' as const, texto });
const abiezer = (texto: string) => ({ quien: 'abiezer' as const, texto });

test('cliente con 📲 activa', () => {
  assert.deepEqual(decidir(chat('inactivo'), cliente('📲 Hola, quiero un agente'), ahora),
    { estado: 'activo', silencioHasta: null, responder: true, retomar: false });
  assert.equal(decidir(chat('activo'), cliente('📲 otra vez'), ahora).responder, true);
});

test('cliente sin 📲 en chat inactivo: Helpi no se mete', () => {
  assert.deepEqual(decidir(chat('inactivo'), cliente('hola Abi'), ahora),
    { estado: 'inactivo', silencioHasta: null, responder: false, retomar: false });
});

test('cliente sin 📲 en chat activo: Helpi responde', () => {
  assert.equal(decidir(chat('activo'), cliente('el martes me sirve'), ahora).responder, true);
});

test('cliente con 📲 no reactiva un chat pausado', () => {
  assert.deepEqual(decidir(chat('pausado'), cliente('📲 hola?'), ahora),
    { estado: 'pausado', silencioHasta: null, responder: false, retomar: false });
  assert.equal(decidir(chat('pausado'), cliente('hola?'), ahora).responder, false);
});

test('dueño con ✋ pausa', () => {
  for (const estado of ['inactivo', 'activo', 'pausado'] as const)
    assert.deepEqual(decidir(chat(estado, en(20)), abiezer('✋ yo sigo'), ahora),
      { estado: 'pausado', silencioHasta: null, responder: false, retomar: false }, estado);
});

test('dueño con 📲 retoma', () => {
  for (const estado of ['inactivo', 'activo', 'pausado'] as const)
    assert.deepEqual(decidir(chat(estado, en(20)), abiezer('📲'), ahora),
      { estado: 'activo', silencioHasta: null, responder: false, retomar: true }, estado);
});

test('✋ gana sobre 📲', () => {
  assert.equal(decidir(chat('activo'), abiezer('📲✋'), ahora).estado, 'pausado');
  assert.equal(decidir(chat('activo'), abiezer('✋🏽 ahora no 📲'), ahora).retomar, false);
});

test('dueño sin emoji silencia 30 min', () => {
  const r = decidir(chat('activo'), abiezer('Hola Carlos, soy Abiezer'), ahora);
  assert.deepEqual(r, { estado: 'activo', silencioHasta: en(30), responder: false, retomar: false });
  // Mientras dure el silencio, el cliente no recibe respuesta de Helpi.
  assert.equal(decidir({ estado: r.estado, silencioHasta: r.silencioHasta }, cliente('listo'), en(10)).responder, false);
  // En un chat inactivo también: si la persona luego manda 📲, Helpi no se mete mientras Abiezer habla.
  assert.equal(decidir(chat('inactivo'), abiezer('qué más'), ahora).silencioHasta?.getTime(), en(30).getTime());
});

test('silencio vencido vuelve a responder', () => {
  assert.equal(decidir(chat('activo', en(-1)), cliente('¿sigues ahí?'), ahora).responder, true);
});
