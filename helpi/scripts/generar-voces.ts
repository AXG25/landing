// Graba las notas de voz de Helpy con la voz de Andrea en ElevenLabs (la misma
// voz de Yuli en la web) y las guarda en voz/*.mp3. Se corre una sola vez, o
// cuando cambie algún texto en src/clips.ts:
//
//   node scripts/generar-voces.ts           graba solo las que faltan
//   node scripts/generar-voces.ts --todas   vuelve a grabar todas
//
// Necesita la clave de ElevenLabs en ELEVENLABS_API_KEY.

import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { NOMBRES_CLIPS, TEXTOS_CLIPS } from '../src/clips.ts';

const VOZ_ANDREA = 'qHkrJuifPpn95wK3rm2A';
const URL_VOZ = `https://api.elevenlabs.io/v1/text-to-speech/${VOZ_ANDREA}?output_format=mp3_22050_32`;
const todas = process.argv.includes('--todas');

mkdirSync(new URL('../voz/', import.meta.url), { recursive: true });
for (const nombre of NOMBRES_CLIPS) {
  const archivo = new URL(`../voz/${nombre}.mp3`, import.meta.url);
  if (existsSync(archivo) && !todas) continue;
  // ElevenLabs lee "Helpy" en inglés raro; "Jélpi" suena como debe.
  const texto = TEXTOS_CLIPS[nombre].replaceAll('Helpy', 'Jélpi');
  const r = await fetch(URL_VOZ, {
    method: 'POST',
    // Sin clave en el entorno no se manda la cabecera (en la sesión de Claude la pone el proxy).
    headers: { 'content-type': 'application/json', ...(process.env.ELEVENLABS_API_KEY ? { 'xi-api-key': process.env.ELEVENLABS_API_KEY } : {}) },
    body: JSON.stringify({ text: texto, model_id: 'eleven_v4', language_code: 'es' }),
  });
  if (!r.ok) throw new Error(`${nombre}: ElevenLabs respondió ${r.status} ${(await r.text()).slice(0, 200)}`);
  writeFileSync(archivo, Buffer.from(await r.arrayBuffer()));
  console.log(`grabada ${nombre}.mp3 (${Math.round(statSync(archivo).size / 1024)} KB)`);
}
