// El arranque de Helpy: lee la configuración, conecta todo y se queda
// escuchando. Es lo que corre en el contenedor de EasyPanel (helpi.mjs, el
// archivo armado a partir de este).
//
// Orden:
//   1. Configuración (variables de entorno + la clave de Anthropic de la web).
//   2. Base de datos: crea las tablas si faltan.
//   3. Clientes: WhatsApp (Evolution), calendario, Claude, transcripción.
//   4. Servidor web en el puerto 3000 (por ahí llegan los mensajes).
//   5. Cada minuto: recordatorios y cierre de llamadas.
// Si algo grave falla, Helpy se apaga con un error y Docker lo vuelve a prender.

import pg from 'pg';
import Anthropic from '@anthropic-ai/sdk';
import { leerConfig } from './config.ts';
import { crearDb } from './db.ts';
import { crearEvolution } from './evolution.ts';
import { crearCalendario } from './calendario.ts';
import { transcribir } from './transcribir.ts';
import { verImagen } from './imagen.ts';
import { crearConversacion } from './conversacion.ts';
import { crearServidor } from './servidor.ts';
import { leerEvento } from './eventos.ts';
import { tick } from './recordatorios.ts';
import { CLIPS } from './voz.ts';
import type { Deps } from './tipos.ts';

const cfg = leerConfig();

const pool = new pg.Pool({ connectionString: cfg.baseDeDatos, max: 5 });
pool.on('error', (error) => console.error('Error en la conexión con la base de datos:', error.message));
const db = crearDb((sql, params) => pool.query(sql, params));
await db.migrar();

const claude = new Anthropic({ apiKey: cfg.anthropicClave, timeout: 60_000 });
const d: Deps = {
  db,
  evo: crearEvolution(cfg.evolution),
  cal: cfg.calendario ? crearCalendario(cfg.calendario) : null,
  claude,
  transcribir: (base64) => transcribir(base64, cfg.openaiClave),
  verImagen: (base64) => verImagen(base64, claude),
  clips: CLIPS,
  grupoAvisos: cfg.grupoAvisos,
  ahora: () => new Date(),
  recientes: new Map(),
};
const conversacion = crearConversacion(d);

const servidor = crearServidor({
  alEvento(cuerpo) {
    const e = leerEvento(cuerpo, new Date());
    if (e) void conversacion.alRecibir(e);
  },
});
servidor.listen(cfg.puerto, () => {
  console.log(`Helpy escuchando en el puerto ${cfg.puerto}${d.cal ? '' : ' (sin calendario todavía)'}`);
});

// Revisión de cada minuto. Si una revisión tarda más de un minuto, no se encima con la siguiente.
let revisando = false;
setInterval(async () => {
  if (revisando) return;
  revisando = true;
  try {
    await tick(d, new Date());
  } catch (error) {
    console.error('Error en la revisión de llamadas:', error);
  } finally {
    revisando = false;
  }
}, 60_000);

// Un error que nadie atrapó: mejor reiniciar limpio que seguir en un estado raro.
process.on('unhandledRejection', (error) => {
  console.error('Error no manejado, Helpy se reinicia:', error);
  process.exit(1);
});
// EasyPanel pide apagar con SIGTERM al desplegar una versión nueva.
process.on('SIGTERM', () => {
  servidor.close();
  void pool.end().finally(() => process.exit(0));
});
