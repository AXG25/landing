// Pruebas de config.ts: que Helpi se niegue a arrancar si le falta una variable
// obligatoria (y diga cuál), y que los valores por defecto sean los esperados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerConfig } from '../src/config.ts';

// Un entorno completo de mentira (los valores no importan, solo que existan).
const completo = {
  EVO_URL: 'http://evo', EVO_KEY: 'k', INSTANCE: 'abi', GROUP_JID: 'g@g.us',
  OPENAI_API_KEY: 'o', DATABASE_URL: 'postgres://x', ANTHROPIC_API_KEY: 'a',
};

test('leerConfig lanza si falta EVO_KEY', () => {
  const { EVO_KEY, ...sinClave } = completo;
  assert.throws(() => leerConfig(sinClave), /EVO_KEY/);
});

test('leerConfig usa PORT 3000 por defecto', () => {
  assert.equal(leerConfig(completo).puerto, 3000);
});

test('el calendario es opcional hasta que el dueño publique el Apps Script', () => {
  const c = leerConfig(completo);
  assert.equal(c.calendario, null);
  const conCal = leerConfig({ ...completo, CALENDARIO_URL: 'https://script', CALENDARIO_SECRETO: 's' });
  assert.deepEqual(conCal.calendario, { url: 'https://script', secreto: 's' });
});
