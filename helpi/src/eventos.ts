// Traduce los avisos que manda Evolution (la conexión con WhatsApp) a un
// formato simple, `Entrante`, que es lo único que el resto de Helpy entiende.
//
// Evolution manda muchos tipos de aviso; aquí se descarta todo lo que no sea un
// mensaje nuevo de una persona en un chat privado.

import { TOPES } from './config.ts';
import type { ClaveMensaje, Entrante } from './tipos.ts';

// Solo chats privados: número normal ("…@s.whatsapp.net") o código "…@lid".
// Así quedan fuera grupos (@g.us), estados (status@broadcast) y canales (@newsletter).
const CHAT_PRIVADO = /@(s\.whatsapp\.net|lid)$/;

// Mensajes que no son de una persona hablando: reacciones (👍 a un mensaje)
// y avisos internos de WhatsApp (mensaje borrado, editado, etc.).
const NO_ES_MENSAJE = ['reactionMessage', 'protocolMessage', 'senderKeyDistributionMessage'];

/**
 * Devuelve el mensaje traducido, o null si Helpy debe ignorar el aviso.
 * `ahora` se recibe como parámetro para poder probar con una hora fija.
 */
export function leerEvento(cuerpo: unknown, ahora: Date): Entrante | null {
  const aviso = cuerpo as { event?: string; data?: any } | null;
  if (aviso?.event !== 'messages.upsert') return null;
  const d = aviso.data ?? {};
  const clave = d.key as ClaveMensaje | undefined;
  if (!clave?.id || !clave.remoteJid || !CHAT_PRIVADO.test(clave.remoteJid)) return null;

  // Al reconectarse, WhatsApp reenvía mensajes viejos: esos no se contestan.
  const fecha = d.messageTimestamp ? new Date(Number(d.messageTimestamp) * 1000) : ahora;
  if (ahora.getTime() - fecha.getTime() > TOPES.edadMaxS * 1000) return null;

  // En los chats con mensajes temporales, el contenido viene "envuelto".
  const m = d.message?.ephemeralMessage?.message ?? d.message;
  if (!m || NO_ES_MENSAJE.some((tipo) => tipo in m)) return null;

  // El texto puede venir en varios sitios según cómo lo escribió WhatsApp.
  const texto: string | undefined =
    m.conversation ?? m.extendedTextMessage?.text ?? m.imageMessage?.caption ?? m.videoMessage?.caption;
  const tipo = m.imageMessage ? 'imagen' : texto ? 'texto' : m.audioMessage ? 'audio' : 'otro';

  return {
    id: clave.id,
    jid: clave.remoteJid,
    // Si el chat viene como "…@lid", remoteJidAlt trae el número real; si no
    // viene, se responde al mismo "…@lid" (Evolution sabe entregar ahí).
    destino: clave.remoteJidAlt ?? clave.remoteJid,
    deMi: clave.fromMe === true,
    tipo,
    texto: texto?.trim() ?? '',
    // Evolution incluye el audio o la foto en base64 si tiene activado "webhook base64".
    base64: tipo === 'audio' || tipo === 'imagen' ? (d.message?.base64 ?? m.base64) : undefined,
    fecha,
    nombrePerfil: d.pushName?.trim() || null,
    clave,
  };
}
