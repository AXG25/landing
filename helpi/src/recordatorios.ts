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
import { avisar, enviarClip, enviarTexto, numeroDe } from './salida.ts';
import type { Deps, Llamada } from './tipos.ts';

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

/** El texto que Helpi le manda al cliente en cada recordatorio (sin nombre, saluda sin él). */
export function textoRecordatorio(a: 'recordar_dia' | 'recordar_hora', nombre: string, inicio: Date): string {
  if (a === 'recordar_dia')
    return `Hola${nombre ? ` ${nombre}` : ''} 👋 Te recuerdo que mañana a las ${formatearHora(inicio)} tienes la llamada con Abiezer, por aquí por WhatsApp. Si necesitas moverla, me dices.`;
  return nombre ? `${nombre}, en una hora te llama Abiezer por aquí 📞` : 'En una hora te llama Abiezer por aquí 📞';
}

/**
 * La revisión de cada minuto: recordatorios, cierre de llamadas y aviso a Abiezer.
 * Cada marca se guarda ANTES de enviar: si Helpi se cae a mitad de camino, al
 * volver no repite el mensaje (prefiere no mandarlo a mandarlo dos veces).
 */
export async function tick(d: Deps, ahora: Date): Promise<void> {
  for (const llamada of await d.db.llamadasPorRevisar()) {
    try {
      await revisar(d, llamada, ahora);
    } catch (error) {
      console.error(`No pude revisar la llamada ${llamada.id}:`, error);
    }
  }
}

async function revisar(d: Deps, l: Llamada, ahora: Date): Promise<void> {
  let acciones = accionesPendientes(l, ahora);
  if (acciones.length === 0) return;
  const c = await d.db.contactoDe(l.jid);
  if (!c) return;
  const chat = { jid: l.jid, destino: c.destino };

  // Antes de actuar, se mira el evento en el calendario: Abiezer pudo borrarlo
  // o moverlo a mano. (Solo cuando hay algo que hacer, para no gastar la cuota
  // diaria de Google con una consulta por llamada cada minuto.)
  if (l.estado === 'agendada' && d.cal) {
    try {
      const evento = await d.cal.leer(l.eventoId);
      if (!evento) {
        await d.db.actualizarLlamada(l.id, { estado: 'cancelada' });
        return;
      }
      if (evento.inicio.getTime() !== l.inicio.getTime()) {
        await d.db.actualizarLlamada(l.id, { inicio: evento.inicio, recordadoDia: false, recordadoHora: false });
        l = { ...l, inicio: evento.inicio, recordadoDia: false, recordadoHora: false };
        acciones = accionesPendientes(l, ahora);
      }
    } catch (error) {
      console.error('No pude leer el evento; sigo con la hora guardada:', error);
    }
  }

  const nombre = c.nombre ?? '';
  for (const a of acciones) {
    if (a === 'recordar_dia') {
      await d.db.actualizarLlamada(l.id, { recordadoDia: true });
      await enviarTexto(d, chat, textoRecordatorio(a, nombre, l.inicio));
    } else if (a === 'recordar_hora') {
      await d.db.actualizarLlamada(l.id, { recordadoHora: true });
      await enviarTexto(d, chat, textoRecordatorio(a, nombre, l.inicio));
      await enviarClip(d, chat, 'recordatorio');
    } else if (a === 'terminar') {
      // Desde aquí la conversación es de Abiezer (sección 1b del diseño).
      await d.db.actualizarLlamada(l.id, { estado: 'terminada' });
      await d.db.guardarContacto(l.jid, { estado: 'pausado', silencioHasta: null });
    } else if (a === 'avisar_post') {
      await d.db.actualizarLlamada(l.id, { avisoPost: true });
      await avisar(d, `¿Hablaste con ${nombre || `+${numeroDe(c.destino)}`}? Si no se conectó, entra a su chat y manda 📲: Helpi le ofrece otro horario. https://wa.me/${numeroDe(c.destino)}`);
    }
  }
}
