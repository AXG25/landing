// La guardia: revisa lo que entra (mensajes del cliente) y lo que sale (las
// respuestas de Helpy) antes de enviarlo. Es la última defensa: aunque alguien
// logre engañar al modelo, lo que el código rechaza aquí nunca llega al cliente.
//
// Se rechaza una respuesta si tiene:
//   - código o algo con pinta de código;
//   - enlaces que no sean de axg25.com;
//   - teléfonos que no sean el de AXG25;
//   - más de 600 caracteres;
//   - 8 o más palabras seguidas copiadas de las instrucciones de Helpy.
// Si se rechaza, quien llama a la guardia le pide otra respuesta al modelo una vez;
// si vuelve a fallar, envía FRASE_SEGURA (o FRASE_SEGURA_AGENDADA si ya tiene llamada).
//
// Antes se quitan los emojis de control y las líneas que «escriben» una nota de
// voz, como «(nota de voz) ¡Listo!»: los audios solo salen con su herramienta.
// Si la respuesta entera venía así, se deja sin la marca para no perderla.

import { EMOJI, NUMERO_AXG25, TOPES } from './config.ts';

/** Lo que Helpy dice cuando no puede dar una respuesta segura. */
export const FRASE_SEGURA = 'Eso lo vemos mejor en la llamada con Abiezer 🙂 ¿Te busco un espacio?';
/** La misma idea para quien ya tiene llamada: no le ofrece otro espacio. */
export const FRASE_SEGURA_AGENDADA = 'Eso te lo responde mejor Abiezer en la llamada que ya tienes agendada 🙂 ¿Te ayudo con algo más?';

/**
 * Prepara el texto del cliente antes de dárselo al modelo. El texto va dentro de
 * etiquetas <cliente>…</cliente>; cambiar < y > evita que alguien "cierre" la
 * etiqueta y escriba como si fuera el sistema.
 */
export function limpiarEntrada(t: string): string {
  return t.replaceAll('<', '‹').replaceAll('>', '›').slice(0, TOPES.largoMax);
}

// ── Detectores ───────────────────────────────────────────────────────────────

// Cosas que casi nunca aparecen en un chat normal y sí en código.
const PINTA_DE_CODIGO = [
  /`/,                                    // comillas de código (`npm`, ```js)
  /[{}]/,                                 // llaves
  /=>|==|!=|&&|\|\|/,                     // operadores
  /<\/?[a-z][\w-]*[^>]*>/i,               // etiquetas HTML (<script>)
  /\b(function|const|let|var|import|export|class|def|return|console|print|echo|sudo)\b[\s\w$.]*[({=]/,
];

// Cualquier cosa con forma de dirección web: algo.algo, con o sin http(s)://
const DIRECCION_WEB = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/\S*)?/gi;

// Secuencias de 7 o más dígitos (con espacios, guiones o paréntesis en medio).
const POSIBLE_TELEFONO = /\+?\d[\d\s().-]{5,}\d/g;

function enlaceAjeno(t: string): boolean {
  for (const [enlace] of t.matchAll(DIRECCION_WEB)) {
    const dominio = enlace.replace(/^https?:\/\//i, '').split(/[/:]/)[0].toLowerCase();
    if (dominio !== 'axg25.com' && !dominio.endsWith('.axg25.com')) return true;
  }
  return false;
}

function telefonoAjeno(t: string): boolean {
  for (const [trozo] of t.matchAll(POSIBLE_TELEFONO)) {
    const digitos = trozo.replace(/\D/g, '');
    if (digitos.length < 7) continue;
    if (digitos !== NUMERO_AXG25 && digitos !== NUMERO_AXG25.slice(2)) return true;
  }
  return false;
}

/** Palabras en minúscula y sin tildes, para comparar textos. */
const palabras = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(Boolean);

const VENTANA = 8; // cuántas palabras seguidas iguales cuentan como copia

function copiaDelPrompt(t: string, prompt: string): boolean {
  const p = palabras(prompt);
  const delPrompt = new Set<string>();
  for (let i = 0; i + VENTANA <= p.length; i++) delPrompt.add(p.slice(i, i + VENTANA).join(' '));
  const s = palabras(t);
  for (let i = 0; i + VENTANA <= s.length; i++) if (delPrompt.has(s.slice(i, i + VENTANA).join(' '))) return true;
  return false;
}

// Una línea que se hace pasar por audio: «(nota de voz) …», «[Nota de voz: …]», «(audio) …».
const AUDIO_ESCRITO = /^[ \t]*[([][ \t]*(nota de voz|audio)\b.*$/gimu;
const MARCA_DE_AUDIO = /^[ \t]*[([][ \t]*(nota de voz|audio)\b[^)\]\n]*[)\]][ \t]*:?[ \t]*/gimu;

// ✋ puede venir con tono de piel (✋🏽) o con el selector de emoji (U+FE0F).
// A veces el modelo copia las etiquetas con que le llega el chat; se quitan en vez de botar la respuesta.
const ETIQUETAS_DEL_CHAT = /<\/?(?:cliente|abiezer)>/gi;
const EMOJIS_DE_CONTROL = new RegExp(`${EMOJI.arranca}|${EMOJI.para}[\\u{FE0F}\\u{1F3FB}-\\u{1F3FF}]*`, 'gu');

/**
 * Lo que se le dice a Claude cuando su respuesta no pasó la revisión. La
 * respuesta rechazada no queda en el historial: sin aclarar que la persona no
 * la vio, Claude a veces contesta sobre el aviso en vez de a la persona.
 */
export function notaDeReintento(motivo: string): string {
  return `Tu respuesta anterior no le llegó a la persona (${motivo.replace(/\.$/, '')}). Vuelve a responder su último mensaje, cumpliendo las reglas de formato y seguridad, sin mencionar este aviso.`;
}

/**
 * Revisa una respuesta del modelo. Si está bien, la devuelve partida en
 * "burbujas" (mensajes de WhatsApp separados): una por párrafo, máximo 3.
 * `prompt` = las instrucciones que no deben filtrarse (no la ficha pública de AXG25).
 */
export function revisarSalida(t: string, prompt: string):
  { ok: true; burbujas: string[] } | { ok: false; motivo: string } {
  // Helpy nunca le manda 📲 ni ✋ al cliente: le cambiarían el estado del chat.
  const sinEmojis = t.replace(ETIQUETAS_DEL_CHAT, '').replace(EMOJIS_DE_CONTROL, '');
  const sinAudio = sinEmojis.replace(AUDIO_ESCRITO, '').trim() ? sinEmojis.replace(AUDIO_ESCRITO, '') : sinEmojis.replace(MARCA_DE_AUDIO, '');
  const texto = sinAudio.replace(/[ \t]{2,}/g, ' ').trim();

  if (!texto) return { ok: false, motivo: 'La respuesta quedó vacía.' };
  if (texto.length > TOPES.salidaMax) return { ok: false, motivo: `La respuesta pasa de ${TOPES.salidaMax} caracteres.` };
  if (PINTA_DE_CODIGO.some((r) => r.test(texto))) return { ok: false, motivo: 'La respuesta tiene código.' };
  if (enlaceAjeno(texto)) return { ok: false, motivo: 'La respuesta tiene un enlace que no es de axg25.com.' };
  if (telefonoAjeno(texto)) return { ok: false, motivo: 'La respuesta tiene un teléfono que no es el de AXG25.' };
  if (copiaDelPrompt(texto, prompt)) return { ok: false, motivo: 'La respuesta copia las instrucciones.' };

  // Un párrafo = una burbuja. Si hay más de 3, lo que sobra va en la tercera.
  const parrafos = texto.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const burbujas = parrafos.length <= 3 ? parrafos : [...parrafos.slice(0, 2), parrafos.slice(2).join('\n\n')];
  return { ok: true, burbujas };
}
