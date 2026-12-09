// Pruebas de la agenda: qué espacios ofrece Helpi y cuáles acepta.
// Todas las horas son de Colombia (UTC−5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { espaciosLibres, validarEspacio, formatear, formatearHora, isoColombia } from '../src/agenda.ts';

const ahora = new Date('2026-12-09T08:00:00-05:00'); // miércoles 8:00 a. m.
const iso = (s: string) => new Date(s).toISOString();
const lista = (fechas: Date[]) => fechas.map((f) => f.toISOString());
const diaLocal = (f: Date) => new Date(f.getTime() - 5 * 3600_000).getUTCDay();

test('el primer espacio respeta las 3 horas de anticipación', () => {
  const e = espaciosLibres(ahora, []);
  assert.equal(e[0].toISOString(), iso('2026-12-09T11:00:00-05:00'));
  assert.equal(e[1].toISOString(), iso('2026-12-09T14:00:00-05:00'));
});

test('sin día: el primero de la mañana y el de la tarde de cada día, hasta 6', () => {
  assert.deepEqual(lista(espaciosLibres(ahora, [])), [
    '2026-12-09T11:00:00-05:00', '2026-12-09T14:00:00-05:00',
    '2026-12-10T09:00:00-05:00', '2026-12-10T14:00:00-05:00',
    '2026-12-11T09:00:00-05:00', '2026-12-11T14:00:00-05:00',
  ].map(iso));
});

test('sábado y domingo nunca aparecen', () => {
  const viernesTarde = new Date('2026-12-11T16:00:00-05:00');
  const e = espaciosLibres(viernesTarde, []);
  assert.equal(e.length, 6);
  assert.equal(e[0].toISOString(), iso('2026-12-14T09:00:00-05:00'));
  for (const f of e) assert.ok([1, 2, 3, 4, 5].includes(diaLocal(f)), f.toISOString());
  assert.deepEqual(espaciosLibres(ahora, [], '2026-12-12'), []);
  assert.deepEqual(espaciosLibres(ahora, [], '2026-12-13'), []);
});

test('nada después de 14 días', () => {
  assert.deepEqual(espaciosLibres(ahora, [], '2026-12-24'), []);
  // Todo ocupado hasta el 22: lo que quede debe estar dentro de los 14 días.
  const ocupado = [{ inicio: new Date('2026-12-09T00:00:00-05:00'), fin: new Date('2026-12-22T00:00:00-05:00') }];
  const tope = ahora.getTime() + 14 * 86400_000;
  const e = espaciosLibres(ahora, ocupado);
  assert.ok(e.length > 0);
  for (const f of e) assert.ok(f.getTime() <= tope, f.toISOString());
});

test('un evento de 14:00 a 15:00 mueve el espacio de la tarde a las 15:00', () => {
  const ocupados = [{ inicio: new Date('2026-12-09T14:00:00-05:00'), fin: new Date('2026-12-09T15:00:00-05:00') }];
  assert.equal(espaciosLibres(ahora, ocupados)[1].toISOString(), iso('2026-12-09T15:00:00-05:00'));
});

test('un bloqueo de día completo quita ese día', () => {
  const ocupados = [{ inicio: new Date('2026-12-10T00:00:00-05:00'), fin: new Date('2026-12-11T00:00:00-05:00') }];
  const e = lista(espaciosLibres(ahora, ocupados));
  assert.ok(!e.some((f) => f.startsWith('2026-12-10')), e.join());
  assert.equal(e[2], iso('2026-12-11T09:00:00-05:00'));
});

test('con día: todos los espacios libres de ese día', () => {
  const e = espaciosLibres(ahora, [], '2026-12-11');
  assert.equal(e.length, 14);
  assert.equal(e[0].toISOString(), iso('2026-12-11T09:00:00-05:00'));
  assert.equal(e[5].toISOString(), iso('2026-12-11T11:30:00-05:00'));
  assert.equal(e[6].toISOString(), iso('2026-12-11T14:00:00-05:00'));
  assert.equal(e[13].toISOString(), iso('2026-12-11T17:30:00-05:00'));
});

test('validarEspacio rechaza formatos y horas fuera de regla', () => {
  const ocupados = [{ inicio: new Date('2026-12-11T16:00:00-05:00'), fin: new Date('2026-12-11T17:00:00-05:00') }];
  const malos = [
    '2026-12-11 15:00',            // sin zona horaria
    '2026-12-11T15:00:00',         // sin zona horaria
    'mañana a las 3',
    '2026-12-11T15:15:00-05:00',   // no empieza en :00 o :30
    '2026-12-11T12:00:00-05:00',   // hora de almuerzo
    '2026-12-11T11:45:00-05:00',
    '2026-12-11T18:00:00-05:00',   // ya cerró
    '2026-12-13T10:00:00-05:00',   // domingo
    '2026-12-09T10:30:00-05:00',   // a menos de 3 horas
    '2026-12-24T10:00:00-05:00',   // a más de 14 días
    '2026-12-11T16:30:00-05:00',   // choca con un evento
  ];
  for (const m of malos) {
    const r = validarEspacio(m, ahora, ocupados);
    assert.equal(r.ok, false, m);
    if (!r.ok) assert.ok(r.motivo.length > 10, m);
  }
  // Termina justo cuando empieza el evento: sí se puede.
  assert.equal(validarEspacio('2026-12-11T15:30:00-05:00', ahora, ocupados).ok, true);
});

test('validarEspacio acepta la hora en UTC si cae dentro de la regla', () => {
  const r = validarEspacio('2026-12-11T20:00:00Z', ahora, []);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.inicio.toISOString(), iso('2026-12-11T15:00:00-05:00'));
});

test('formatear', () => {
  assert.equal(formatear(new Date('2026-12-11T15:00:00-05:00')), 'viernes 11 de diciembre, 3:00 p. m.');
  assert.equal(formatear(new Date('2026-12-14T12:30:00-05:00')), 'lunes 14 de diciembre, 12:30 p. m.');
});

test('formatearHora', () => {
  assert.equal(formatearHora(new Date('2026-12-11T09:30:00-05:00')), '9:30 a. m.');
});

test('isoColombia', () => {
  assert.equal(isoColombia(new Date('2026-12-11T20:00:00Z')), '2026-12-11T15:00:00-05:00');
  assert.equal(isoColombia(new Date('2026-12-12T02:30:00Z')), '2026-12-11T21:30:00-05:00');
});
