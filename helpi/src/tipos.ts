// Tipos compartidos: las "formas" de los datos que se pasan entre las partes de
// Helpy. No hay lógica aquí, solo definiciones.

/** En qué está Helpy en un chat: callada, atendiendo, o pausada por Abiezer. */
export type EstadoChat = 'inactivo' | 'activo' | 'pausado';

/** Quién escribió un mensaje guardado en el historial. */
export type Quien = 'cliente' | 'helpi' | 'abiezer';

/** La "llave" con la que WhatsApp (vía Evolution) identifica un mensaje. */
export interface ClaveMensaje {
  id: string;
  remoteJid: string;        // el chat: "57300…@s.whatsapp.net" o un código "…@lid"
  fromMe: boolean;          // true = salió de este número (Abiezer o Helpy)
  remoteJidAlt?: string;    // el número real cuando el chat viene como "…@lid"
}

/** Un mensaje que acaba de llegar, ya traducido del formato de Evolution. */
export interface Entrante {
  id: string;
  jid: string;              // el chat (remoteJid)
  destino: string;          // a dónde responder: remoteJidAlt si existe, si no el jid
  deMi: boolean;            // lo envió este número (Abiezer desde el celular, o Helpy)
  tipo: 'texto' | 'audio' | 'imagen' | 'otro';  // "otro" = sticker, documento…
  texto: string;            // en una foto, el texto que la acompaña
  base64?: string;          // el audio o la foto, si Evolution ya lo mandó incluido
  fecha: Date;
  nombrePerfil: string | null;  // el nombre que la persona puso en su WhatsApp
  clave: ClaveMensaje;
}

/** Lo que Helpy sabe de una persona. Es una fila de la tabla `contactos`. */
export interface Contacto {
  jid: string;
  destino: string;
  nombre: string | null;
  negocio: string | null;
  necesidad: string | null;
  notas: string | null;
  estado: EstadoChat;
  silencioHasta: Date | null;   // Abiezer escribió: Helpy no habla hasta esta hora
}

/** Un mensaje del historial de un chat. */
export interface Mensaje {
  quien: Quien;
  texto: string;
  audio: boolean;               // true si el texto viene de transcribir una nota de voz
  fecha: Date;
}

/** Una llamada agendada con Abiezer. Es una fila de la tabla `llamadas`. */
export interface Llamada {
  id: number;
  jid: string;
  eventoId: string;             // el id del evento en Google Calendar
  inicio: Date;
  estado: 'agendada' | 'terminada' | 'cancelada';
  creada: Date;                 // cuándo se agendó (o se movió por última vez)
  recordadoDia: boolean;        // ¿ya se mandó el recordatorio del día antes?
  recordadoHora: boolean;       // ¿ya se mandó el de 1 hora antes?
  avisoPost: boolean;           // ¿ya se le avisó a Abiezer después de la llamada?
}

/** Un rango de tiempo ocupado en el calendario. */
export interface Intervalo {
  inicio: Date;
  fin: Date;
}

// ── Dependencias compartidas ─────────────────────────────────────────────────
// Todo lo que Helpy necesita del mundo exterior, junto en un solo objeto. En
// producción lo arma main.ts; en las pruebas se arma con piezas falsas.

import type Anthropic from '@anthropic-ai/sdk';
import type { Db } from './db.ts';
import type { Evolution } from './evolution.ts';
import type { Calendario } from './calendario.ts';
import type { NombreClip } from './clips.ts';

export interface Deps {
  db: Db;
  evo: Evolution;
  cal: Calendario | null;                // null hasta que esté conectada la cuenta robot de Google
  claude: Pick<Anthropic, 'messages'>;
  transcribir(base64: string): Promise<string>;
  verImagen(base64: string): Promise<{ texto: string; usd: number }>;  // describe una foto del cliente
  clips: Record<NombreClip, { texto: string; base64: string }>;
  grupoAvisos: string;                   // el grupo donde Helpy le avisa cosas a Abiezer
  ahora(): Date;
  /** Textos y audios que Helpy está enviando, para reconocer su "eco" (ver salida.ts). */
  recientes: Map<string, { texto: string; audio: boolean; hasta: number }[]>;
  esperaMs?: number;                     // cuánto esperar a que el cliente deje de escribir
  azar?: () => number;                   // para el tiempo de «escribiendo…» (fijo en pruebas)
}
