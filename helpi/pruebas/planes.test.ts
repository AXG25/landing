import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cotizacion, miles, PLANES, precioPersonalizado, trmDeHoy } from '../src/planes.ts';
import { FICHA } from '../src/prompt.ts';

const trm = async () => 3494;

test('el Personalizado deja 67 % de ganancia, de a 5 USD y nunca menos que el Plus', () => {
  assert.equal(precioPersonalizado(3500, 3494), 200);
  assert.equal(precioPersonalizado(3600, 3494), 205);
  assert.equal(precioPersonalizado(5000, 3494), 275);
  assert.equal(precioPersonalizado(8000, 3494), 435);
});

test('cotizar da el plan que alcanza y el Personalizado arriba de 3.600', async () => {
  assert.match(await cotizacion(300, trm), /Básico: 35 USD/);
  assert.match(await cotizacion(450, trm), /Básico: 35 USD/);
  assert.match(await cotizacion(451, trm), /Estándar: 60 USD/);
  assert.match(await cotizacion(3600, trm), /Plus: 200 USD/);
  assert.match(await cotizacion(3601, trm), /Personalizado.*unos 205 USD/);
  assert.match(await cotizacion(5000, trm), /Personalizado para 5\.000 clientes al mes: unos 275 USD.*aproximado/);
  assert.match(await cotizacion(0, trm), /cuántos clientes/);
});

test('la TRM sale de la web del día y, si falla, queda la última conocida', async () => {
  const falla = (async () => { throw new Error('sin red'); }) as unknown as typeof fetch;
  assert.equal(await trmDeHoy(falla), 3494);
});

test('la ficha da los mismos planes que cotizar, por mes y sin topes por día', () => {
  for (const p of PLANES) assert.ok(FICHA.includes(`${p.nombre}, desde ${p.usd} USD (hasta ${miles(p.clientes)}`), p.nombre);
  assert.match(FICHA, /Para más de 3\.600 clientes al mes hay un plan Personalizado/);
  assert.doesNotMatch(FICHA, /al día/);
  assert.match(FICHA, /pago único de instalación de 60 USD, en cualquier plan\. Si paga 3 meses por adelantado, la instalación es gratis/);
  assert.match(FICHA, /Contestar llamadas .* va aparte y cuesta más/);
  for (const p of PLANES) assert.ok(FICHA.includes(`${p.nombre} ${miles(p.usd * 10)} USD`), `anual ${p.nombre}`);
});
