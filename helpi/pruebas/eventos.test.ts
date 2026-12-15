// Pruebas de leerEvento: cómo Helpy traduce lo que manda Evolution.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerEvento } from '../src/eventos.ts';

const AHORA = new Date('2026-12-10T15:00:00Z');
const seg = Math.floor(AHORA.getTime() / 1000);

/** Arma un evento "messages.upsert" como los que manda Evolution. */
function msg(jid: string, fromMe: boolean, message: unknown, ts = seg, extra: Record<string, unknown> = {}) {
  return {
    event: 'messages.upsert',
    instance: 'abi',
    data: { key: { id: 'ABC123', remoteJid: jid, fromMe, ...extra }, pushName: 'Ana', message, messageTimestamp: ts },
  };
}

test('texto simple de cliente', () => {
  const e = leerEvento(msg('573001112233@s.whatsapp.net', false, { conversation: '📲 Hola' }), AHORA);
  assert.ok(e);
  assert.equal(e.tipo, 'texto');
  assert.equal(e.texto, '📲 Hola');
  assert.equal(e.deMi, false);
  assert.equal(e.jid, '573001112233@s.whatsapp.net');
  assert.equal(e.destino, '573001112233@s.whatsapp.net');
  assert.equal(e.nombrePerfil, 'Ana');
  assert.deepEqual(e.fecha, AHORA);
});

test('texto extendido cuenta como texto, y la foto trae su pie', () => {
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { extendedTextMessage: { text: 'mira https://axg25.com' } }), AHORA)?.texto, 'mira https://axg25.com');
  const foto = leerEvento(msg('57300@s.whatsapp.net', false, { imageMessage: { caption: 'esta es mi tienda' } }), AHORA);
  assert.equal(foto?.tipo, 'imagen');
  assert.equal(foto?.texto, 'esta es mi tienda');
});

test('grupo, estado y canal se ignoran', () => {
  for (const jid of ['120363000000@g.us', 'status@broadcast', '120363000000@newsletter'])
    assert.equal(leerEvento(msg(jid, false, { conversation: 'hola' }), AHORA), null, jid);
});

test('otros eventos de Evolution se ignoran', () => {
  assert.equal(leerEvento({ event: 'messages.update', data: {} }, AHORA), null);
  assert.equal(leerEvento(null, AHORA), null);
  assert.equal(leerEvento('basura', AHORA), null);
});

test('evento viejo se ignora', () => {
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { conversation: 'hola' }, seg - 121), AHORA), null);
  assert.notEqual(leerEvento(msg('57300@s.whatsapp.net', false, { conversation: 'hola' }, seg - 119), AHORA), null);
});

test('audio', () => {
  const e = leerEvento(msg('57300@s.whatsapp.net', false, { audioMessage: { seconds: 4 }, base64: 'T2dnUw==' }), AHORA);
  assert.equal(e?.tipo, 'audio');
  assert.equal(e?.base64, 'T2dnUw==');
});

test('sticker es otro y la foto sin pie es imagen', () => {
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { stickerMessage: {} }), AHORA)?.tipo, 'otro');
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { imageMessage: {} }), AHORA)?.tipo, 'imagen');
});

test('reacción es null', () => {
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { reactionMessage: { text: '👍' } }), AHORA), null);
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, { protocolMessage: { type: 0 } }), AHORA), null);
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', false, undefined), AHORA), null);
});

test('mensajes temporales: el texto viene envuelto en ephemeralMessage', () => {
  const e = leerEvento(msg('57300@s.whatsapp.net', false, { ephemeralMessage: { message: { extendedTextMessage: { text: 'hola' } } } }), AHORA);
  assert.equal(e?.tipo, 'texto');
  assert.equal(e?.texto, 'hola');
});

test('mensaje de Abiezer desde el celular', () => {
  assert.equal(leerEvento(msg('57300@s.whatsapp.net', true, { conversation: '✋' }), AHORA)?.deMi, true);
});

test('lid con remoteJidAlt', () => {
  const e = leerEvento(msg('987654321@lid', false, { conversation: 'hola' }, seg, { remoteJidAlt: '573001112233@s.whatsapp.net' }), AHORA);
  assert.equal(e?.jid, '987654321@lid');
  assert.equal(e?.destino, '573001112233@s.whatsapp.net');
});

test('lid sin remoteJidAlt conserva el jid para responder', () => {
  const e = leerEvento(msg('987654321@lid', false, { conversation: 'hola' }), AHORA);
  assert.equal(e?.destino, '987654321@lid');
});
