// Recordatorios y cierre de cada llamada agendada.
//
// Cada minuto, Helpi revisa las llamadas y pregunta aquí qué toca hacer:
//   - recordar_dia:  el día anterior desde las 9:00 a. m. (solo si se agendó con
//                    más de 24 h de anticipación; si no, sobra).
//   - recordar_hora: 1 hora antes.
//   - terminar:      al acabar la media hora, Helpi se pausa en ese chat
//                    (desde ahí la conversación es de Abiezer).
//   - avisar_post:   10 minutos después, le pregunta a Abiezer en el grupo si
//                    hablaron (sección 1b del diseño).
// Cada acción tiene su marca en la base de datos para no repetirse.

import { REGLAS } from './config.ts';
import { formatearHora } from './agenda.ts';
import type { Llamada } from './tipos.ts';

export type Accion = 'recordar_dia' | 'recordar_hora' | 'terminar' | 'avisar_post';

const MIN = 60_000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;
const DESFASE = REGLAS.offsetMin * MIN; // Colombia = UTC−5

/** Las 9:00 a. m. (hora de Colombia) del día anterior a `inicio`. */
function nueveDelDiaAntes(inicio: Date): number {
  const l = new Date(inicio.getTime() + DESFASE);
  const medianoche = Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()) - DESFASE;
  return medianoche - DIA + 9 * HORA;
}

/** Lo que toca hacer con esta llamada ahora mismo (puede ser nada). */
export function accionesPendientes(l: Llamada, ahora: Date): Accion[] {
  if (l.estado === 'cancelada') return [];
  const t = ahora.getTime();
  const inicio = l.inicio.getTime();
  const fin = inicio + REGLAS.duracionMin * MIN;
  const acciones: Accion[] = [];

  const agendadaConTiempo = inicio - l.creada.getTime() > DIA;
  if (!l.recordadoDia && agendadaConTiempo && t >= nueveDelDiaAntes(l.inicio) && t < inicio - HORA)
    acciones.push('recordar_dia');
  if (!l.recordadoHora && t >= inicio - HORA && t < inicio) acciones.push('recordar_hora');
  if (l.estado === 'agendada' && t >= fin) acciones.push('terminar');
  if (!l.avisoPost && t >= fin + 10 * MIN) acciones.push('avisar_post');
  return acciones;
}

/** El texto que Helpi le manda al cliente en cada recordatorio. */
export function textoRecordatorio(a: 'recordar_dia' | 'recordar_hora', nombre: string, inicio: Date): string {
  if (a === 'recordar_dia')
    return `Hola ${nombre} 👋 Te recuerdo que mañana a las ${formatearHora(inicio)} tienes la llamada con Abiezer, por aquí por WhatsApp. Si necesitas moverla, me dices.`;
  return `${nombre}, en una hora te llama Abiezer por aquí 📞`;
}
