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

test('el calendario es opcional hasta que estén la cuenta robot y los dos calendarios', () => {
  assert.equal(leerConfig(completo).calendario, null);
  const cuenta = { type: 'service_account', client_email: 'helpy@p.iam.gserviceaccount.com', private_key: '-----BEGIN PRIVATE KEY-----\nX\n-----END PRIVATE KEY-----\n' };
  const cal = { GOOGLE_CUENTA_ROBOT: JSON.stringify(cuenta), CALENDARIO_PRINCIPAL: 'dueno@gmail.com', CALENDARIO_LLAMADAS: 'x@group.calendar.google.com' };
  assert.equal(leerConfig({ ...completo, ...cal, CALENDARIO_LLAMADAS: '' }).calendario, null);
  assert.deepEqual(leerConfig({ ...completo, ...cal }).calendario, {
    cuenta: { client_email: cuenta.client_email, private_key: cuenta.private_key },
    principal: 'dueno@gmail.com', llamadas: 'x@group.calendar.google.com',
  });
});

test('una llave de la cuenta robot dañada da un error que nombra la variable, sin mostrar la llave', () => {
  assert.throws(() => leerConfig({ ...completo, GOOGLE_CUENTA_ROBOT: '{"private_key":"SECRETA', CALENDARIO_PRINCIPAL: 'a', CALENDARIO_LLAMADAS: 'b' }),
    (e: Error) => e.message.includes('GOOGLE_CUENTA_ROBOT') && !e.message.includes('SECRETA'));
});
