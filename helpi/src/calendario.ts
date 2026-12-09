// Cliente del calendario de Abiezer. Helpi no habla directo con Google: le
// pide todo a un Apps Script (calendario/Code.gs) que Abiezer pega en su cuenta
// de Google y publica como "aplicación web". El script solo obedece si el
// mensaje trae el SECRETO correcto.
//
// Acciones: ver lo ocupado, crear, mover, cancelar y leer un evento.

import type { Intervalo } from './tipos.ts';

export interface Calendario {
  ocupados(desde: Date, hasta: Date): Promise<Intervalo[]>;
  // clave: la misma reserva da la misma clave; si se repite, el script devuelve el evento ya creado.
  crear(e: { inicio: Date; fin: Date; titulo: string; descripcion: string; clave: string }): Promise<string>;
  mover(eventoId: string, inicio: Date, fin: Date): Promise<void>;
  cancelar(eventoId: string): Promise<void>;
  leer(eventoId: string): Promise<{ inicio: Date } | null>;
}

export function crearCalendario(
  cfg: { url: string; secreto: string },
  fetchFn: typeof fetch = fetch,
): Calendario {
  /** Le manda una acción al Apps Script y devuelve su respuesta. */
  async function pedir(accion: string, datos: Record<string, unknown>): Promise<any> {
    const r = await fetchFn(cfg.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secreto: cfg.secreto, accion, ...datos }),
      redirect: 'follow',                   // Google responde con una redirección a la respuesta real
      signal: AbortSignal.timeout(15_000),  // si Google no contesta en 15 s, se da por caído
    });
    const texto = await r.text();
    let respuesta: any;
    try {
      respuesta = JSON.parse(texto);
    } catch {
      // Suele pasar si el script no está publicado para "Cualquier usuario".
      throw new Error(`El calendario no respondió JSON (código ${r.status})`);
    }
    if (!respuesta?.ok) throw new Error(`El calendario dijo: ${String(respuesta?.error ?? 'error desconocido').slice(0, 200)}`);
    return respuesta;
  }

  return {
    async ocupados(desde, hasta) {
      const r = await pedir('ocupados', { desde: desde.toISOString(), hasta: hasta.toISOString() });
      return (r.ocupados ?? []).map((o: { inicio: string; fin: string }) => ({ inicio: new Date(o.inicio), fin: new Date(o.fin) }));
    },

    /**
     * Crea el evento y devuelve su id. El script rechaza si el espacio ya está
     * ocupado, salvo que lo ocupe un evento con esta misma clave (un reintento).
     */
    async crear({ inicio, fin, titulo, descripcion, clave }) {
      const r = await pedir('crear', { inicio: inicio.toISOString(), fin: fin.toISOString(), titulo, descripcion, clave });
      return String(r.id);
    },

    async mover(eventoId, inicio, fin) {
      await pedir('mover', { id: eventoId, inicio: inicio.toISOString(), fin: fin.toISOString() });
    },

    async cancelar(eventoId) {
      await pedir('cancelar', { id: eventoId });
    },

    /** La hora actual del evento, o null si Abiezer lo borró del calendario. */
    async leer(eventoId) {
      const r = await pedir('leer', { id: eventoId });
      return r.evento ? { inicio: new Date(r.evento.inicio) } : null;
    },
  };
}
