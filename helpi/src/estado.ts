// Decide qué pasa en un chat cuando llega un mensaje: si Helpi atiende, se calla
// o se pausa. Es la tabla de la sección 1 del diseño, convertida en código.
//
// Resumen para el dueño:
//   - El cliente escribe con 📲 → Helpi empieza a atender ese chat.
//   - Abiezer escribe con ✋     → Helpi se calla en ese chat hasta que Abiezer mande 📲.
//   - Abiezer escribe con 📲     → Helpi vuelve a atender y retoma con un mensaje corto.
//   - Abiezer escribe sin emoji  → Helpi se calla 30 minutos en ese chat.
//   - En un chat pausado, solo Abiezer puede reactivar a Helpi (el cliente no).

import { EMOJI, TOPES } from './config.ts';
import type { EstadoChat } from './tipos.ts';

export interface Decision {
  estado: EstadoChat;          // el estado nuevo del chat
  silencioHasta: Date | null;  // hasta cuándo se calla Helpi (porque Abiezer escribió)
  responder: boolean;          // ¿Helpi le contesta al cliente ahora?
  retomar: boolean;            // ¿Helpi retoma el chat porque Abiezer se lo devolvió?
}

export function decidir(
  c: { estado: EstadoChat; silencioHasta: Date | null },
  m: { quien: 'cliente' | 'abiezer'; texto: string },
  ahora: Date,
): Decision {
  const pide_pausa = m.texto.includes(EMOJI.para);
  const pide_arranque = m.texto.includes(EMOJI.arranca);

  if (m.quien === 'abiezer') {
    // Si el mensaje trae los dos emojis, gana ✋: ante la duda, Helpi se calla.
    if (pide_pausa) return { estado: 'pausado', silencioHasta: null, responder: false, retomar: false };
    if (pide_arranque) return { estado: 'activo', silencioHasta: null, responder: false, retomar: true };
    // Abiezer está hablando con la persona: Helpi no se mete durante 30 minutos.
    const hasta = new Date(ahora.getTime() + TOPES.silencioMin * 60_000);
    return { estado: c.estado, silencioHasta: hasta, responder: false, retomar: false };
  }

  // Mensaje del cliente. 📲 solo activa un chat que estaba inactivo, nunca uno pausado.
  const estado: EstadoChat = c.estado === 'inactivo' && pide_arranque ? 'activo' : c.estado;
  const callado = c.silencioHasta !== null && c.silencioHasta > ahora;
  return {
    estado,
    silencioHasta: callado ? c.silencioHasta : null, // un silencio vencido se borra
    responder: estado === 'activo' && !callado,
    retomar: false,
  };
}
