// Prueba de la única lógica propia del despliegue: mezclar las variables de entorno.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reenvioParaN8n, unirEnv } from '../scripts/desplegar.ts';

test('unirEnv conserva los valores que ya estaban y agrega los nuevos al final', () => {
  const antes = 'EVO_URL=http://a-mano:8080\n# nota del dueño\nCALENDARIO_LLAMADAS=x@group.calendar.google.com?a=b=c';
  const despues = unirEnv(antes, { EVO_URL: 'http://n8n_evolution-api:8080', TZ: 'America/Bogota', CALENDARIO_LLAMADAS: '' });
  assert.equal(despues, 'EVO_URL=http://a-mano:8080\n# nota del dueño\nCALENDARIO_LLAMADAS=x@group.calendar.google.com?a=b=c\nTZ=America/Bogota');
});

test('unirEnv sin variables previas deja solo las nuevas', () => {
  assert.equal(unirEnv('', { PORT: '3000', INSTANCE: 'abi' }), 'PORT=3000\nINSTANCE=abi');
});

test('reenvioParaN8n no copia el FORWARD_URL del bot si ya apunta a Helpi (sería un bucle)', () => {
  assert.equal(reenvioParaN8n('http://n8n_n8n:5678/webhook/abc'), 'http://n8n_n8n:5678/webhook/abc');
  assert.throws(() => reenvioParaN8n('http://n8n_helpi:3000/evolution'), /N8N_FORWARD_URL/);
});
