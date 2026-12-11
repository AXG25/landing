// Todo lo que Helpy envía: mensajes al cliente, notas de voz y avisos a Abiezer.
//
// El "eco": cuando Helpy envía un mensaje, WhatsApp (vía Evolution) lo vuelve a
// avisar como un mensaje "enviado desde este número", a veces antes de que
// Evolution le devuelva a Helpy el id del mensaje. Si Helpy no lo reconociera,
// creería que lo escribió Abiezer y se callaría 30 minutos. Por eso, antes de
// enviar, anota el texto en `recientes`; esEco() lo busca ahí y en la tabla
// `enviados`.

import { EMOJI } from './config.ts';
import { msEscribiendo, msGrabando } from './humano.ts';
import type { NombreClip } from './clips.ts';
import type { Deps, Entrante } from './tipos.ts';

const ECO_MS = 60_000; // un eco que llegue más de un minuto después ya no se espera

export interface Chat { jid: string; destino: string }

/** El número sin "@s.whatsapp.net" (para los enlaces wa.me). */
export const numeroDe = (destino: string) => destino.split('@')[0];

/** Anota lo que Helpy está por enviar, bajo el chat y bajo su número. */
function anotar(d: Deps, chat: Chat, marca: { texto: string; audio: boolean }) {
  const ahora = d.ahora().getTime();
  const lista = (d.recientes.get(chat.jid) ?? []).filter((m) => m.hasta > ahora);
  lista.push({ ...marca, hasta: ahora + ECO_MS });
  d.recientes.set(chat.jid, lista);
  d.recientes.set(chat.destino, lista);
}

/** ¿Este mensaje "mío" es en realidad uno que envió Helpy? */
export async function esEco(d: Deps, e: Entrante): Promise<boolean> {
  if (await d.db.esEnviado(e.id)) return true;
  const ahora = d.ahora().getTime();
  for (const clave of [e.jid, e.destino]) {
    const lista = d.recientes.get(clave);
    const i = lista?.findIndex((m) => m.hasta > ahora && (e.tipo === 'audio' ? m.audio : !m.audio && m.texto === e.texto)) ?? -1;
    if (lista && i >= 0) {
      lista.splice(i, 1); // cada envío tiene un solo eco
      return true;
    }
  }
  return false;
}

/** Envía un texto al cliente con «escribiendo…» y lo guarda en el historial. */
export async function enviarTexto(d: Deps, chat: Chat, texto: string): Promise<void> {
  anotar(d, chat, { texto, audio: false });
  const id = await d.evo.enviarTexto(chat.destino, texto, msEscribiendo(texto, d.azar));
  if (id) await d.db.marcarEnviado(id);
  await d.db.guardarMensaje(chat.jid, { quien: 'helpi', texto, audio: false, fecha: d.ahora(), waId: id || undefined });
}

/** Envía una nota de voz de Andrea con «grabando audio…» y la guarda en el historial. */
export async function enviarClip(d: Deps, chat: Chat, nombre: NombreClip): Promise<void> {
  const clip = d.clips[nombre];
  anotar(d, chat, { texto: '', audio: true });
  const id = await d.evo.enviarAudio(chat.destino, clip.base64, msGrabando(clip.base64));
  if (id) await d.db.marcarEnviado(id);
  await d.db.guardarMensaje(chat.jid, { quien: 'helpi', texto: clip.texto, audio: true, fecha: d.ahora(), waId: id || undefined });
}

/**
 * Envía con Helpy «en línea» y la desconecta al terminar, como una persona que
 * abre WhatsApp, contesta y lo cierra. Sin esto WhatsApp no muestra «escribiendo…»
 * ni «grabando audio…» (la instancia de Evolution tiene alwaysOnline apagado).
 * Si la presencia falla, el mensaje igual sale.
 */
export async function enLinea(d: Deps, chat: Chat, enviar: () => Promise<void>): Promise<void> {
  await d.evo.presencia(chat.destino, 'available').catch((error) => console.error('No pude ponerme en línea:', error));
  try {
    await enviar();
  } finally {
    await d.evo.presencia(chat.destino, 'unavailable').catch(() => {});
  }
}

/**
 * Le avisa algo a Abiezer en el grupo «Solicitudes de helpy». Empieza con 🤖
 * para que el bot personal no lo tome como una orden. Nunca lanza error: se usa
 * justamente cuando algo ya salió mal.
 */
export async function avisar(d: Deps, texto: string): Promise<void> {
  try {
    await d.evo.enviarTexto(d.grupoAvisos, `${EMOJI.bot}${texto}`, 0);
  } catch (error) {
    console.error('No pude avisarle a Abiezer:', error);
  }
}
