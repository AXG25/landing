// Arma Helpi en un solo archivo (dist/helpi.mjs) y lo sube a EasyPanel.
//
//   node scripts/desplegar.ts --solo-build   solo arma dist/helpi.mjs
//   node scripts/desplegar.ts                arma y despliega en EasyPanel
//
// El archivo final lleva todo adentro: el código, las librerías y las notas de
// voz (en base64). Así el servidor no necesita instalar nada: solo Node.
//
// El despliegue habla con la API de EasyPanel (panel.axg25.com). Si existe la
// variable EASYPANEL_TOKEN la manda como clave; en la sesión de Claude la pone
// el proxy, y ahí Node necesita NODE_USE_ENV_PROXY=1 para usarlo.
// Ninguna clave se imprime nunca: los errores salen con las claves tapadas.

import { build } from 'esbuild';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';

const raiz = new URL('..', import.meta.url).pathname;
const SALIDA = `${raiz}dist/helpi.mjs`;

const PANEL = 'https://panel.axg25.com/api/trpc/';
const PROYECTO = 'n8n';                 // el proyecto de EasyPanel donde viven Evolution, el bot y n8n
const SERVICIO = 'helpi';
const BASE_DE_DATOS = 'helpi-db';
// El .env de la web (lo escribe el despliegue de la web en el VPS). De ahí sale ANTHROPIC_API_KEY.
const ENV_WEB = '/var/www/landing/.next/standalone/.env.production.local';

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

/**
 * Mezcla variables de entorno (formato CLAVE=valor, una por línea).
 * Lo que ya estaba gana: así no se pisa un cambio hecho a mano en EasyPanel
 * (por ejemplo CALENDARIO_URL) ni el secreto del calendario ya generado.
 * Las variables nuevas van al final.
 */
export function unirEnv(existente: string, nuevas: Record<string, string>): string {
  const lineas = existente.split('\n').filter((l) => l.trim() !== '');
  const yaEstan = new Set(lineas.map((l) => l.split('=', 1)[0].trim()));
  for (const [clave, valor] of Object.entries(nuevas)) if (!yaEstan.has(clave)) lineas.push(`${clave}=${valor}`);
  return lineas.join('\n');
}

/**
 * A dónde le pasa Helpi la copia de cada evento: a donde se la pasaba el bot.
 * Si el FORWARD_URL del bot ya apunta a Helpi, copiarlo haría que Helpi se
 * reenviara todo a sí mismo sin fin: en ese caso hay que ponerlo a mano.
 */
export function reenvioParaN8n(forwardDelBot: string): string {
  if (forwardDelBot.includes('n8n_helpi'))
    throw new Error('El FORWARD_URL del bot ya apunta a Helpi: pon a mano N8N_FORWARD_URL (el webhook de n8n) en el servicio helpi.');
  return forwardDelBot;
}

/** Lee "CLAVE=valor" por línea a un objeto. */
function leerEnv(texto: string): Record<string, string> {
  return Object.fromEntries(texto.split('\n').filter((l) => l.includes('=')).map((l) => {
    const i = l.indexOf('=');
    return [l.slice(0, i).trim(), l.slice(i + 1)];
  }));
}

// --- Conversación con EasyPanel (su API es tRPC: GET para leer, POST para cambiar). ---

const secretos: string[] = [];
/** Tapa cualquier clave conocida antes de mostrar un texto. */
const tapar = (t: string) => secretos.reduce((s, x) => (x.length >= 6 ? s.split(x).join('[oculto]') : s), t);

async function panel(proc: string, input: unknown, metodo: 'GET' | 'POST'): Promise<any> {
  const cuerpo = JSON.stringify({ json: input });
  const r = await fetch(metodo === 'GET' ? `${PANEL}${proc}?input=${encodeURIComponent(cuerpo)}` : `${PANEL}${proc}`, {
    method: metodo,
    headers: {
      'content-type': 'application/json',
      ...(process.env.EASYPANEL_TOKEN ? { authorization: `Bearer ${process.env.EASYPANEL_TOKEN}` } : {}),
    },
    body: metodo === 'POST' ? cuerpo : undefined,
    signal: AbortSignal.timeout(120_000),
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`EasyPanel respondió ${r.status} en ${proc}: ${tapar(texto).slice(0, 300)}`);
  const j = JSON.parse(texto);
  const datos = j.result?.data ?? j;  // según la versión, la respuesta viene en result.data o directa
  return datos?.json ?? datos;
}
const leer = (proc: string, input: unknown = {}) => panel(proc, input, 'GET');
const cambiar = (proc: string, input: unknown) => panel(proc, input, 'POST');

const aleatorio = () => randomBytes(24).toString('base64url');
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function desplegar(): Promise<void> {
  // EasyPanel no acepta envíos de más de 1 MB: el archivo va comprimido (gzip) y en
  // base64, y el contenedor lo descomprime al arrancar (igual que el bot).
  const comprimido = gzipSync(readFileSync(await armar()), { level: 9 }).toString('base64');
  console.log(`Comprimido: ${Math.round(comprimido.length / 1024)} KB`);
  const servicio = { projectName: PROYECTO, serviceName: SERVICIO };
  const { services } = await leer('projects.listProjectsAndServices');
  const existe = (tipo: string, nombre: string) =>
    services.some((s: any) => s.projectName === PROYECTO && s.type === tipo && s.name === nombre);

  // 1. La base de datos propia de Helpi (Postgres). La contraseña no se imprime.
  if (!existe('postgres', BASE_DE_DATOS)) {
    const password = aleatorio();
    secretos.push(password);
    await cambiar('services.postgres.createService', { projectName: PROYECTO, serviceName: BASE_DE_DATOS, databaseName: 'helpi', password });
    console.log(`Creada la base de datos ${BASE_DE_DATOS}.`);
  }
  const db = await leer('services.postgres.inspectService', { projectName: PROYECTO, serviceName: BASE_DE_DATOS });
  secretos.push(db.password);
  const databaseUrl = `postgres://${db.user}:${encodeURIComponent(db.password)}@${PROYECTO}_${BASE_DE_DATOS}:5432/${db.databaseName}`;

  // 2. El servicio: una imagen de Node que corre el archivo armado.
  if (!existe('app', SERVICIO)) {
    await cambiar('services.app.createService', servicio);
    console.log(`Creado el servicio ${SERVICIO}.`);
  }
  await cambiar('services.app.updateSourceImage', { ...servicio, image: 'node:22-alpine' });
  // Sin "zero downtime": dos copias de Helpi a la vez podrían mandar un recordatorio dos veces.
  const arranque = "sh -c 'base64 -d /app/helpi.b64 | gunzip -c > /tmp/helpi.mjs && exec node /tmp/helpi.mjs'";
  await cambiar('services.app.updateDeploy', { ...servicio, deploy: { command: arranque, replicas: 1, zeroDowntime: false } });

  // 3. Montajes: el archivo de Helpi y el .env de la web (solo lectura de la clave de Anthropic).
  const montajes: any[] = await leer('mounts.listMounts', servicio);
  const archivo = { type: 'file', mountPath: '/app/helpi.b64', content: comprimido };
  const i = montajes.findIndex((m) => m.type === 'file' && m.mountPath === archivo.mountPath);
  if (i >= 0) await cambiar('mounts.updateMount', { ...servicio, index: i, values: archivo });
  else await cambiar('mounts.createMount', { ...servicio, values: archivo });
  if (!montajes.some((m) => m.type === 'bind' && m.mountPath === '/run/axg25/landing.env'))
    await cambiar('mounts.createMount', { ...servicio, values: { type: 'bind', hostPath: ENV_WEB, mountPath: '/run/axg25/landing.env' } });

  // 4. Variables: las del bot se copian sin mostrarlas; lo que ya tenga Helpi se respeta.
  const bot = leerEnv((await leer('services.app.inspectService', { projectName: PROYECTO, serviceName: 'bot' })).env);
  secretos.push(...Object.values(bot));
  for (const clave of ['EVO_KEY', 'GROUP_JID', 'OPENAI_API_KEY', 'FORWARD_URL'])
    if (!bot[clave]?.trim()) throw new Error(`El servicio bot no tiene ${clave}; no puedo copiarla.`);
  const actual = (await leer('services.app.inspectService', servicio)).env ?? '';
  secretos.push(...Object.values(leerEnv(actual)));
  const env = unirEnv(actual, {
    EVO_URL: 'http://n8n_evolution-api:8080',
    EVO_KEY: bot.EVO_KEY,
    INSTANCE: 'abi',
    GROUP_JID: bot.GROUP_JID,
    OPENAI_API_KEY: bot.OPENAI_API_KEY,
    // Helpi le sigue pasando a n8n la copia de cada evento (si ya estaba, se respeta).
    N8N_FORWARD_URL: leerEnv(actual).N8N_FORWARD_URL ?? reenvioParaN8n(bot.FORWARD_URL),
    DATABASE_URL: databaseUrl,
    CALENDARIO_URL: '',                // se llena cuando el dueño publique el Apps Script
    CALENDARIO_SECRETO: aleatorio(),   // solo se usa si no había uno
    TZ: 'America/Bogota',
    PORT: '3000',
  });
  await cambiar('services.app.updateEnv', { ...servicio, env });
  console.log(`Variables listas: ${Object.keys(leerEnv(env)).join(', ')}.`);

  // 5. Desplegar y esperar a que el contenedor lleve 30 s seguidos corriendo
  // (si Helpi se cae al arrancar, Docker crea otro contenedor y la cuenta vuelve a cero).
  const inicio = Date.now() / 1000;
  await cambiar('services.app.deployService', servicio);
  console.log('Desplegando…');
  for (let intento = 0; intento < 60; intento++) {
    await esperar(5000);
    const contenedores: any[] = await leer('projects.getDockerContainers', { service: `${PROYECTO}_${SERVICIO}` }).catch(() => []);
    const nuevo = contenedores.find((c) => c.State === 'running' && c.Created >= inicio - 5);
    if (nuevo && Date.now() / 1000 - nuevo.Created >= 30) {
      console.log(`Helpi está corriendo (${nuevo.Status}).`);
      return;
    }
  }
  throw new Error('Helpi no se quedó corriendo 30 s seguidos. Revisa sus registros (Logs) en EasyPanel.');
}

// Solo corre si se ejecuta este archivo (las pruebas lo importan sin desplegar nada).
if (import.meta.filename === process.argv[1]) {
  if (process.argv.includes('--solo-build')) await armar();
  else await desplegar().catch((error) => {
    console.error(tapar(String(error)));
    process.exit(1);
  });
}
