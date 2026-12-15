// Pruebas de los clientes externos (Evolution y transcripción; el calendario va en calendario.test.ts) con
// un `fetch` falso que anota cada petición y devuelve lo que la prueba diga.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEvolution } from '../src/evolution.ts';
import { transcribir } from '../src/transcribir.ts';

interface Peticion { url: string; init: RequestInit }

/** Un fetch de mentiras: responde `cuerpo` con `estado` y guarda lo que le pidieron. */
function fetchFalso(cuerpo: unknown, estado = 200) {
  const peticiones: Peticion[] = [];
  const fn = async (url: string | URL | Request, init: RequestInit = {}) => {
    peticiones.push({ url: String(url), init });
    const texto = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
    return new Response(texto, { status: estado });
  };
  return { fn: fn as typeof fetch, peticiones };
}
const json = (p: Peticion) => JSON.parse(String(p.init.body));
const cabecera = (p: Peticion, nombre: string) => new Headers(p.init.headers).get(nombre);

const EVO = { url: 'http://evo:8080', clave: 'CLAVE-SECRETA-EVO', instancia: 'abi' };

test('enviarTexto manda number, text y delay y devuelve key.id', async () => {
  const f = fetchFalso({ key: { id: 'WA123', remoteJid: 'x', fromMe: true } });
  const evo = crearEvolution(EVO, f.fn);
  assert.equal(await evo.enviarTexto('573001112233@s.whatsapp.net', 'Hola 👋', 3000), 'WA123');
  const [p] = f.peticiones;
  assert.equal(p.url, 'http://evo:8080/message/sendText/abi');
  assert.equal(p.init.method, 'POST');
  assert.equal(cabecera(p, 'apikey'), 'CLAVE-SECRETA-EVO');
  assert.deepEqual(json(p), { number: '573001112233@s.whatsapp.net', text: 'Hola 👋', delay: 3000 });
});

test('presencia: «en línea» o desconectado, por /chat/sendPresence', async () => {
  const f = fetchFalso({ presence: 'available' });
  const evo = crearEvolution(EVO, f.fn);
  await evo.presencia('57300@s.whatsapp.net', 'available');
  const [p] = f.peticiones;
  assert.equal(p.url, 'http://evo:8080/chat/sendPresence/abi');
  assert.deepEqual(json(p), { number: '57300@s.whatsapp.net', presence: 'available', delay: 0 });
});

test('enviarAudio, marcarLeido y base64DeMedia', async () => {
  const f = fetchFalso({ key: { id: 'WA9' }, base64: 'T2dnUw==' });
  const evo = crearEvolution(EVO, f.fn);
  const clave = { id: 'M1', remoteJid: '57300@s.whatsapp.net', fromMe: false };
  assert.equal(await evo.enviarAudio('57300@s.whatsapp.net', 'QUJD', 2500), 'WA9');
  await evo.marcarLeido(clave);
  assert.equal(await evo.base64DeMedia(clave), 'T2dnUw==');
  const [audio, leido, media] = f.peticiones;
  assert.equal(audio.url, 'http://evo:8080/message/sendWhatsAppAudio/abi');
  assert.deepEqual(json(audio), { number: '57300@s.whatsapp.net', audio: 'QUJD', delay: 2500, encoding: true });
  assert.equal(leido.url, 'http://evo:8080/chat/markMessageAsRead/abi');
  assert.deepEqual(json(leido), { readMessages: [{ remoteJid: '57300@s.whatsapp.net', fromMe: false, id: 'M1' }] });
  assert.equal(media.url, 'http://evo:8080/chat/getBase64FromMediaMessage/abi');
  assert.deepEqual(json(media), { message: { key: clave } });
});

test('error de Evolution no incluye la clave', async () => {
  const f = fetchFalso('{"error":"Unauthorized","apikey":"CLAVE-SECRETA-EVO"}', 401);
  const evo = crearEvolution(EVO, f.fn);
  await assert.rejects(evo.enviarTexto('57300', 'hola', 2000), (e: Error) => {
    assert.match(e.message, /401/);
    assert.match(e.message, /sendText/);
    assert.ok(!e.message.includes('CLAVE-SECRETA-EVO'), e.message);
    return true;
  });
});

test('transcribir manda multipart con gpt-4o-mini-transcribe y es', async () => {
  const f = fetchFalso({ text: '  quiero agendar el martes  ' });
  assert.equal(await transcribir('T2dnUw==', 'CLAVE-OPENAI', f.fn), 'quiero agendar el martes');
  const [p] = f.peticiones;
  assert.equal(p.url, 'https://api.openai.com/v1/audio/transcriptions');
  assert.equal(cabecera(p, 'authorization'), 'Bearer CLAVE-OPENAI');
  const form = p.init.body as FormData;
  assert.equal(form.get('model'), 'gpt-4o-mini-transcribe');
  assert.equal(form.get('language'), 'es');
  const archivo = form.get('file') as File;
  assert.equal(archivo.name, 'audio.ogg');
  assert.equal(archivo.type, 'audio/ogg');
  assert.deepEqual(Buffer.from(await archivo.arrayBuffer()), Buffer.from('T2dnUw==', 'base64'));
});

test('transcribir lanza si OpenAI falla, sin mostrar la clave', async () => {
  const f = fetchFalso({ error: { message: 'Invalid file format' } }, 400);
  await assert.rejects(transcribir('T2dnUw==', 'CLAVE-OPENAI', f.fn), (e: Error) =>
    /400/.test(e.message) && !e.message.includes('CLAVE-OPENAI'));
});
