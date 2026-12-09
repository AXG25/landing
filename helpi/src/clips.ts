// Las notas de voz de Andrea (la voz de Helpi): frases cortas y genéricas que se
// graban una sola vez en ElevenLabs (scripts/grabar-voces.ts) y viajan dentro
// del programa. Aquí solo están sus nombres y lo que dicen; el audio está en
// voz/*.mp3 y lo carga voz.ts.

export const NOMBRES_CLIPS = ['saludo', 'un_momento', 'agendada', 'recordatorio', 'despedida', 'no_entendi'] as const;
export type NombreClip = (typeof NOMBRES_CLIPS)[number];

/** Lo que dice cada clip (también se guarda así en el historial del chat). */
export const TEXTOS_CLIPS: Record<NombreClip, string> = {
  saludo: '¡Hola! Soy Helpi, la asistente de AXG25. Cuéntame de tu negocio y vemos cómo te podemos ayudar.',
  un_momento: 'Dame un segundito y te reviso la agenda.',
  agendada: '¡Listo! Quedó agendada tu llamada con Abiezer.',
  recordatorio: 'Te escribo para recordarte la llamada de hoy con Abiezer.',
  despedida: 'Gracias por escribirnos, que te vaya súper.',
  no_entendi: 'Uy, no te alcancé a entender el audio. ¿Me lo repites?',
};
