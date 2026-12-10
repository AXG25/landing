// Cliente de Evolution API: la conexión con WhatsApp (instancia "abi", el número
// de AXG25). Con esto Helpy envía textos y notas de voz, marca mensajes como
// leídos y descarga los audios que manda el cliente.
//
// `delay` hace que WhatsApp muestre «escribiendo…» (o «grabando audio…») durante
// ese tiempo antes de que aparezca el mensaje, como haría una persona. WhatsApp
// solo lo muestra si la cuenta está «en línea»: para eso está presencia().

import type { ClaveMensaje } from './tipos.ts';

export interface Evolution {
  enviarTexto(destino: string, texto: string, msEscribiendo: number): Promise<string>;
  enviarAudio(destino: string, base64: string, msGrabando: number): Promise<string>;
  presencia(destino: string, estado: 'available' | 'unavailable'): Promise<void>;
  marcarLeido(clave: ClaveMensaje): Promise<void>;
  base64DeMedia(clave: ClaveMensaje): Promise<string>;
}

export function crearEvolution(
  cfg: { url: string; clave: string; instancia: string },
  fetchFn: typeof fetch = fetch,
): Evolution {
  /** Hace un POST a Evolution y devuelve la respuesta en JSON. */
  async function llamar(ruta: string, cuerpo: unknown): Promise<any> {
    const r = await fetchFn(`${cfg.url}${ruta}/${cfg.instancia}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: cfg.clave },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(60_000), // el delay de «escribiendo…» cuenta dentro de este tiempo
    });
    if (!r.ok) {
      // El error dice qué falló (código y ruta), pero nunca muestra la clave.
      const detalle = (await r.text().catch(() => '')).slice(0, 200).replaceAll(cfg.clave, '***');
      throw new Error(`Evolution respondió ${r.status} en ${ruta}: ${detalle}`);
    }
    return r.json().catch(() => null);
  }

  return {
    /** Envía un texto y devuelve el id del mensaje en WhatsApp. */
    async enviarTexto(destino, texto, msEscribiendo) {
      const r = await llamar('/message/sendText', { number: destino, text: texto, delay: msEscribiendo });
      return r?.key?.id ?? '';
    },

    /** Envía una nota de voz (como si se hubiera grabado en el momento). */
    async enviarAudio(destino, base64, msGrabando) {
      const r = await llamar('/message/sendWhatsAppAudio', { number: destino, audio: base64, delay: msGrabando, encoding: true });
      return r?.key?.id ?? '';
    },

    /** Pone el número «en línea» (available) o desconectado (unavailable). */
    async presencia(destino, estado) {
      await llamar('/chat/sendPresence', { number: destino, presence: estado, delay: 0 });
    },

    /** Pone los chulitos azules (leído) en un mensaje del cliente. */
    async marcarLeido(clave) {
      await llamar('/chat/markMessageAsRead', { readMessages: [{ remoteJid: clave.remoteJid, fromMe: clave.fromMe, id: clave.id }] });
    },

    /** Descarga de WhatsApp el audio (u otro archivo) de un mensaje, en base64. */
    async base64DeMedia(clave) {
      const r = await llamar('/chat/getBase64FromMediaMessage', { message: { key: clave } });
      if (!r?.base64) throw new Error('Evolution no devolvió el audio');
      return r.base64;
    },
  };
}
