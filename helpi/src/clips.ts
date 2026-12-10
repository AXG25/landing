// Las notas de voz de Andrea (la voz de Helpy): frases cortas y genéricas que se
// graban una sola vez en ElevenLabs (scripts/generar-voces.ts) y viajan dentro
// del programa. Aquí solo están sus nombres y lo que dicen; el audio está en
// voz/*.mp3 y lo carga voz.ts.

export const NOMBRES_CLIPS = ['saludo', 'un_momento', 'agendada', 'recordatorio', 'despedida', 'no_entendi'] as const;
export type NombreClip = (typeof NOMBRES_CLIPS)[number];

/** Lo que dice cada clip (también se guarda así en el historial del chat). */
export const TEXTOS_CLIPS: Record<NombreClip, string> = {
  saludo: '¡Hola! Soy Helpy, la asistente de AXG25. Cuéntame de tu negocio y te ayudo a agendar una llamada con Abiezer.',
  un_momento: 'Dame un segundito y te reviso la agenda.',
  agendada: '¡Listo! Quedó agendada tu llamada. Abiezer te llama por aquí mismo.',
  recordatorio: 'Te escribo para recordarte la llamada de hoy. ¡Nos hablamos!',
  despedida: 'Gracias por escribirnos. ¡Que te vaya súper!',
  no_entendi: 'Uy, no te alcancé a entender el audio. ¿Me lo repites o me escribes?',
};
