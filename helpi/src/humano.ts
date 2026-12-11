// Ritmo humano: que Helpy no conteste como una máquina.
//
// 1. Espera a que el cliente termine de escribir: si alguien manda tres mensajes
//    seguidos, Helpy responde una sola vez, 25 segundos después del último.
// 2. Mientras "escribe", WhatsApp muestra «escribiendo…» durante un tiempo que
//    depende del largo del mensaje (ver msEscribiendo).
// 3. Nunca responde dos veces a la vez en el mismo chat: si llegan mensajes
//    mientras está respondiendo, los atiende en la siguiente vuelta (y si llegan
//    antes de que envíe, conversacion.ts bota esa respuesta y contesta todo junto).

import { TOPES } from './config.ts';
import type { Entrante } from './tipos.ts';

// Alguien que escribe rápido en el celular: hasta 3 mensajes seguidos tardan como mucho ~21 s.
const LETRAS_POR_SEGUNDO = 8;
const MIN_MS = 1500;
const MAX_MS = 7000;
const VARIACION = 0.15; // ±15 %, para que no siempre tarde lo mismo

/**
 * Cuántos milisegundos mostrar «grabando audio…» antes de una nota de voz: lo
 * que dura el audio. Los mp3 se graban a 32 kbps (mp3_22050_32 en
 * scripts/generar-voces.ts), o sea 4 bytes por milisegundo.
 */
export function msGrabando(base64: string): number {
  return Math.round(Buffer.byteLength(base64, 'base64') / 4);
}

/**
 * Cuántos milisegundos mostrar «escribiendo…» antes de enviar `texto`:
 * unas 8 letras por segundo, entre 1,5 y 7 segundos, con un poco de azar.
 * `azar` se puede cambiar en las pruebas para que el resultado sea fijo.
 */
export function msEscribiendo(texto: string, azar: () => number = Math.random): number {
  const base = (texto.length / LETRAS_POR_SEGUNDO) * 1000;
  const conAzar = base * (1 + (azar() * 2 - 1) * VARIACION);
  return Math.round(Math.min(MAX_MS, Math.max(MIN_MS, conAzar)));
}

interface EstadoCola {
  pendientes: Entrante[];
  reloj?: ReturnType<typeof setTimeout>;
  ocupado: boolean;        // ¿hay un turno en curso en este chat?
  tocaAlTerminar: boolean; // ¿se cumplió la espera mientras había un turno en curso?
}

/**
 * Cola por chat. Junta los mensajes de cada persona y llama a `procesar` con
 * todos juntos cuando la persona lleva `esperaMs` sin escribir.
 */
export class Cola {
  private readonly procesar: (jid: string, lote: Entrante[]) => Promise<void>;
  private readonly esperaMs: number;
  private readonly chats = new Map<string, EstadoCola>();

  constructor(procesar: (jid: string, lote: Entrante[]) => Promise<void>, esperaMs: number = TOPES.esperaMs) {
    this.procesar = procesar;
    this.esperaMs = esperaMs;
  }

  /** ¿Hay mensajes de este chat esperando turno? (la persona siguió escribiendo) */
  tienePendientes(jid: string): boolean {
    return (this.chats.get(jid)?.pendientes.length ?? 0) > 0;
  }

  /** Agrega un mensaje y vuelve a empezar la cuenta de espera de ese chat. */
  encolar(jid: string, e: Entrante): void {
    let c = this.chats.get(jid);
    if (!c) this.chats.set(jid, (c = { pendientes: [], ocupado: false, tocaAlTerminar: false }));
    c.pendientes.push(e);
    clearTimeout(c.reloj);
    c.reloj = setTimeout(() => void this.disparar(jid), this.esperaMs);
  }

  private async disparar(jid: string): Promise<void> {
    const c = this.chats.get(jid);
    if (!c) return;
    c.reloj = undefined;
    // Si Helpy todavía está respondiendo, este lote sale apenas termine.
    if (c.ocupado) { c.tocaAlTerminar = true; return; }
    const lote = c.pendientes.splice(0);
    if (lote.length === 0) return;

    c.ocupado = true;
    c.tocaAlTerminar = false;
    try {
      await this.procesar(jid, lote);
    } catch (error) {
      // procesar ya maneja sus errores; esto es solo para que la cola no se trabe.
      console.error('Error en el turno de', jid, error);
    } finally {
      c.ocupado = false;
      if (c.tocaAlTerminar && !c.reloj) {
        c.tocaAlTerminar = false;
        void this.disparar(jid);
      } else if (!c.reloj && c.pendientes.length === 0) {
        this.chats.delete(jid); // chat sin nada pendiente: no se guarda en memoria
      }
    }
  }
}
