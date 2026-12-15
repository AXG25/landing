import { test } from 'node:test';
import assert from 'node:assert/strict';
import jpeg from 'jpeg-js';
import { achicar, verImagen } from '../src/imagen.ts';

/** Un JPEG de prueba: mitad izquierda negra, mitad derecha blanca. */
function foto(w: number, h: number): string {
  const data = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = x < w / 2 ? 0 : 255;
      data[i + 3] = 255;
    }
  return Buffer.from(jpeg.encode({ data, width: w, height: h }, 90).data).toString('base64');
}
const medida = (b64: string) => { const i = jpeg.decode(Buffer.from(b64, 'base64')); return [i.width, i.height, i]; };

test('achica las fotos grandes a 1.024 px por el lado largo, sin dañar la imagen', () => {
  const r = achicar(foto(2048, 1536));
  assert.equal(r.tipo, 'image/jpeg');
  const [w, h, img] = medida(r.base64) as [number, number, { data: Uint8Array }];
  assert.deepEqual([w, h], [1024, 768]);
  assert.ok(img.data[0] < 30 && img.data[(1023) * 4] > 225, 'conserva lo negro y lo blanco');
});

test('las fotos pequeñas y las que no son JPEG pasan igual', () => {
  const chica = foto(800, 600);
  assert.deepEqual(achicar(chica), { base64: chica, tipo: 'image/jpeg' });
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]).toString('base64');
  assert.deepEqual(achicar(png), { base64: png, tipo: 'image/png' });
  assert.throws(() => achicar(Buffer.from('no es una imagen').toString('base64')));
});

test('verImagen manda la foto achicada a Claude y devuelve el texto y el costo', async () => {
  let pedido: any;
  const claude = { messages: { async create(p: unknown) {
    pedido = p;
    return { content: [{ type: 'text', text: 'Comprobante de Nequi por 35.000 pesos.' }], stop_reason: 'end_turn', usage: { input_tokens: 1200, output_tokens: 80 } };
  } } };
  const r = await verImagen(foto(2000, 1000), claude as any);
  assert.equal(r.texto, 'Comprobante de Nequi por 35.000 pesos.');
  assert.ok(r.usd > 0 && r.usd < 0.001);
  const img = pedido.messages[0].content[0];
  assert.equal(img.source.media_type, 'image/jpeg');
  assert.deepEqual(medida(img.source.data).slice(0, 2), [1024, 512]);
});

test('si Claude no describe la foto, verImagen falla', async () => {
  const claude = { messages: { async create() { return { content: [], stop_reason: 'refusal', usage: { input_tokens: 1, output_tokens: 0 } }; } } };
  await assert.rejects(verImagen(foto(100, 100), claude as any), /no describió/);
});
