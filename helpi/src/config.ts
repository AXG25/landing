// Configuración de Helpi: las reglas fijas (horarios, topes, emojis) y las
// variables de entorno que se ponen en EasyPanel (claves, direcciones).
//
// Si cambias una regla de negocio (por ejemplo, el horario de las llamadas),
// este es el único archivo que hay que tocar.

import type { ConfigCalendario } from './calendario.ts';
import { existsSync } from 'node:fs';

/** Reglas de la agenda de Abiezer. */
export const REGLAS = {
  duracionMin: 30,                       // cada llamada dura 30 minutos
  franjas: [[9, 12], [14, 18]] as const, // de 9 a 12 y de 2 a 6 (hora de Colombia)
  dias: [1, 2, 3, 4, 5] as const,        // lunes (1) a viernes (5)
  anticipacionH: 3,                      // como mínimo 3 horas antes
  maxDias: 14,                           // como máximo 2 semanas hacia adelante
  offsetMin: -300,                       // Colombia = UTC−5 todo el año (no hay horario de verano)
};

/** Ritmo humano, límites anti-abuso y tope de gasto. */
export const TOPES = {
  esperaMs: 6000,        // espera 6 s a que el cliente termine de escribir antes de contestar
  mensajesHora: 30,      // más de 30 mensajes del cliente en una hora = abuso → se pausa
  largoMax: 2000,        // un mensaje de más de 2.000 caracteres = abuso → se pausa
  salidaMax: 600,        // las respuestas de Helpi no pasan de 600 caracteres
  silencioMin: 30,       // si Abiezer escribe sin emoji, Helpi se calla 30 minutos
  vozCada: 6,            // como mucho una nota de voz cada 6 mensajes de Helpi
  gastoDiarioUsd: 2,     // si Claude cuesta más de USD 2 en un día, Helpi se pausa
  edadMaxS: 120,         // mensajes de hace más de 2 min (llegan al reconectar) se ignoran
};

/** Los emojis que controlan a Helpi. */
export const EMOJI = {
  arranca: '📲',   // en un mensaje del cliente o de Abiezer: Helpi atiende el chat
  para: '✋',      // en un mensaje de Abiezer: Helpi se calla en ese chat
  bot: '🤖 ',      // prefijo de los avisos en el grupo; el bot personal ignora lo que empieza así
};

/** El número de AXG25 (el único teléfono que Helpi puede escribir en un mensaje). */
export const NUMERO_AXG25 = '573025479797';

/** Archivo de la web con la clave de Anthropic, montado en el contenedor (solo lectura). */
const ARCHIVO_CLAVES_WEB = '/run/axg25/landing.env';

export interface Config {
  evolution: { url: string; clave: string; instancia: string };
  grupoAvisos: string;            // id del grupo «Mensajes programados»
  openaiClave: string;            // para transcribir audios
  anthropicClave: string;
  baseDeDatos: string;            // DATABASE_URL de Postgres
  calendario: ConfigCalendario | null;  // null hasta que estén la cuenta robot y los dos calendarios
  reenviarA: string | null;       // la copia de cada evento para n8n
  puerto: number;
}

/** La llave de la cuenta robot (el JSON que da Google Cloud, en una sola línea). */
function cuentaRobot(json: string): ConfigCalendario['cuenta'] {
  let c: any;
  try { c = JSON.parse(json); } catch { /* sin el detalle: traería parte de la llave */ }
  if (!c?.client_email || !c?.private_key) throw new Error('GOOGLE_CUENTA_ROBOT no es el JSON de la llave de la cuenta robot');
  return { client_email: c.client_email, private_key: c.private_key };
}

/**
 * Lee la configuración de las variables de entorno.
 * Lanza un error que nombra la variable que falta, para que el problema se vea
 * en los registros de EasyPanel apenas arranca.
 */
export function leerConfig(env: Record<string, string | undefined> = process.env): Config {
  // La clave de Anthropic se reutiliza de la web: su archivo .env está montado en
  // el contenedor. loadEnvFile no pisa variables que ya existan.
  if (env === process.env && existsSync(ARCHIVO_CLAVES_WEB)) process.loadEnvFile(ARCHIVO_CLAVES_WEB);

  const falta = (nombre: string): string => {
    const valor = env[nombre]?.trim();
    if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
    return valor;
  };
  const robot = env.GOOGLE_CUENTA_ROBOT?.trim();
  const principal = env.CALENDARIO_PRINCIPAL?.trim();
  const llamadas = env.CALENDARIO_LLAMADAS?.trim();

  return {
    evolution: { url: falta('EVO_URL'), clave: falta('EVO_KEY'), instancia: falta('INSTANCE') },
    grupoAvisos: falta('GROUP_JID'),
    openaiClave: falta('OPENAI_API_KEY'),
    anthropicClave: falta('ANTHROPIC_API_KEY'),
    baseDeDatos: falta('DATABASE_URL'),
    calendario: robot && principal && llamadas ? { cuenta: cuentaRobot(robot), principal, llamadas } : null,
    reenviarA: env.N8N_FORWARD_URL?.trim() || null,
    puerto: Number(env.PORT ?? 3000),
  };
}
