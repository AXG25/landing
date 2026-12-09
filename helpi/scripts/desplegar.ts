// Arma Helpi en un solo archivo (dist/helpi.mjs) y lo sube a EasyPanel.
//
//   node scripts/desplegar.ts --solo-build   solo arma dist/helpi.mjs
//
// El archivo final lleva todo adentro: el código, las librerías y las notas de
// voz (en base64). Así el servidor no necesita instalar nada: solo Node.

import { build } from 'esbuild';
import { statSync } from 'node:fs';

const raiz = new URL('..', import.meta.url).pathname;
const SALIDA = `${raiz}dist/helpi.mjs`;

/** Arma dist/helpi.mjs a partir de src/main.ts. */
export async function armar(): Promise<string> {
  await build({
    entryPoints: [`${raiz}src/main.ts`],
    outfile: SALIDA,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    loader: { '.mp3': 'base64' },  // las notas de voz quedan dentro como texto
    external: ['pg-native'],       // opcional en "pg"; no se usa
    // Algunas librerías usan require(); en un módulo ESM hay que crearlo.
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    logLevel: 'warning',
  });
  console.log(`Listo: dist/helpi.mjs (${Math.round(statSync(SALIDA).size / 1024)} KB)`);
  return SALIDA;
}

if (process.argv.includes('--solo-build')) await armar();
