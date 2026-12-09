// Pruebas de los recordatorios: qué toca hacer con una llamada en cada momento.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accionesPendientes, textoRecordatorio } from '../src/recordatorios.ts';
import type { Llamada } from '../src/tipos.ts';

const h = (s: string) => new Date(`${s}-05:00`); // hora de Colombia
const llamada = (cambios: Partial<Llamada> = {}): Llamada => ({
  id: 1, jid: 'c@s.whatsapp.net', eventoId: 'ev1',
  inicio: h('2026-12-10T15:00:00'),   // jueves 3:00 p. m.
  creada: h('2026-12-07T10:00:00'),   // agendada el lunes
  estado: 'agendada', recordadoDia: false, recordadoHora: false, avisoPost: false,
  ...cambios,
});

test('recordatorio del día antes a las 9:00', () => {
  assert.deepEqual(accionesPendientes(llamada(), h('2026-12-09T08:59:00')), []);
  assert.deepEqual(accionesPendientes(llamada(), h('2026-12-09T09:00:00')), ['recordar_dia']);
  assert.deepEqual(accionesPendientes(llamada(), h('2026-12-09T18:00:00')), ['recordar_dia']);
  assert.deepEqual(accionesPendientes(llamada({ recordadoDia: true }), h('2026-12-09T09:00:00')), []);
});

test('recordatorio de 1 hora antes, sin repetir el del día', () => {
  assert.deepEqual(accionesPendientes(llamada({ recordadoDia: true }), h('2026-12-10T13:59:00')), []);
  assert.deepEqual(accionesPendientes(llamada({ recordadoDia: true }), h('2026-12-10T14:00:00')), ['recordar_hora']);
  // Si el del día no salió (Helpi estaba apagado), ya no tiene sentido mandarlo.
  assert.deepEqual(accionesPendientes(llamada(), h('2026-12-10T14:00:00')), ['recordar_hora']);
});

test('llamada agendada con menos de 24 h no lleva recordatorio del día antes', () => {
  const pronto = llamada({ inicio: h('2026-12-10T15:00:00'), creada: h('2026-12-10T10:00:00') });
  assert.deepEqual(accionesPendientes(pronto, h('2026-12-10T11:00:00')), []);
  assert.deepEqual(accionesPendientes(pronto, h('2026-12-10T14:00:00')), ['recordar_hora']);
});

test('al terminar la llamada se pausa el chat y 10 min después se avisa a Abiezer', () => {
  const pasada = llamada({ recordadoDia: true, recordadoHora: true });
  assert.deepEqual(accionesPendientes(pasada, h('2026-12-10T15:29:00')), []);
  assert.deepEqual(accionesPendientes(pasada, h('2026-12-10T15:30:00')), ['terminar']);
  assert.deepEqual(accionesPendientes(pasada, h('2026-12-10T15:40:00')), ['terminar', 'avisar_post']);
  assert.deepEqual(accionesPendientes({ ...pasada, estado: 'terminada' }, h('2026-12-10T15:40:00')), ['avisar_post']);
});

test('con todo ya hecho no queda nada pendiente', () => {
  const hecha = llamada({ estado: 'terminada', recordadoDia: true, recordadoHora: true, avisoPost: true });
  assert.deepEqual(accionesPendientes(hecha, h('2026-12-10T16:00:00')), []);
});

test('una llamada cancelada no hace nada', () => {
  const cancelada = llamada({ estado: 'cancelada' });
  for (const t of ['2026-12-09T09:00:00', '2026-12-10T14:00:00', '2026-12-10T15:40:00'])
    assert.deepEqual(accionesPendientes(cancelada, h(t)), [], t);
});

test('textos de los recordatorios', () => {
  assert.equal(textoRecordatorio('recordar_dia', 'Carlos', h('2026-12-10T15:00:00')),
    'Hola Carlos 👋 Te recuerdo que mañana a las 3:00 p. m. tienes la llamada con Abiezer, por aquí por WhatsApp. Si necesitas moverla, me dices.');
  assert.equal(textoRecordatorio('recordar_hora', 'Carlos', h('2026-12-10T15:00:00')),
    'Carlos, en una hora te llama Abiezer por aquí 📞');
});

test('textos de los recordatorios sin nombre', () => {
  assert.equal(textoRecordatorio('recordar_dia', '', h('2026-12-10T15:00:00')),
    'Hola 👋 Te recuerdo que mañana a las 3:00 p. m. tienes la llamada con Abiezer, por aquí por WhatsApp. Si necesitas moverla, me dices.');
  assert.equal(textoRecordatorio('recordar_hora', '', h('2026-12-10T15:00:00')), 'En una hora te llama Abiezer por aquí 📞');
});

test('el recordatorio del día antes solo sale el día anterior (dice «mañana»)', () => {
  // Pasada la medianoche ya no es «mañana»: queda el de 1 hora antes.
  assert.deepEqual(accionesPendientes(llamada(), h('2026-12-10T00:30:00')), []);
  // Movida el mismo día de la llamada: tampoco.
  const movida = llamada({ inicio: h('2026-12-10T16:00:00'), creada: h('2026-12-10T10:00:00') });
  assert.deepEqual(accionesPendientes(movida, h('2026-12-10T10:01:00')), []);
});

test('agendada después de las 9:00 del día anterior: no hay recordatorio del día (acaba de confirmarla)', () => {
  const ayer = llamada({ inicio: h('2026-12-08T15:00:00'), creada: h('2026-12-07T10:00:00') });
  assert.deepEqual(accionesPendientes(ayer, h('2026-12-07T10:01:00')), []);
  assert.deepEqual(accionesPendientes(ayer, h('2026-12-08T14:00:00')), ['recordar_hora']);
});
