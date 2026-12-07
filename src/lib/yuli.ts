// Yuli's test call: a scripted phone call with pre-recorded audio, so a visit costs nothing.
// Each node is one audio clip, public/audio/yuli/<id>.mp3, made by scripts/yuli-audio.ts.
// No "@/" imports: `npm test` and the audio script run this file directly with Node.

export const YULI_PLACE = "Veterinaria La Manada";
export const YULI_VOICE = "qHkrJuifPpn95wK3rm2A"; // ElevenLabs library: "Andrea - Polite, Cheerful and Calm" (paisa)

export type CallNode = {
  say: string; // what Yuli says: the audio script and the subtitle
  options?: { label: string; next: string }[]; // what the visitor can answer
  end?: "bye" | "transfer"; // the call ends after this clip
};

// what the visitor can say once Yuli asks "¿Le puedo ayudar en algo más?"
const MORE = [
  { label: "¿Usted es una persona o una máquina?", next: "ia" },
  { label: "¿A qué horas atienden?", next: "horario" },
  { label: "No, eso era todo. ¡Gracias!", next: "despedida" },
];

// prices and times in words: the voice reads them as written
export const YULI_CALL: Record<string, CallNode> = {
  inicio: {
    say: "Veterinaria La Manada, buenas tardes, le habla Yuli. ¿En qué le puedo colaborar?",
    options: [
      { label: "Quiero una cita para vacunar a mi perrito", next: "vacuna" },
      { label: "Mi gata no quiere comer desde ayer", next: "gata" },
      { label: "Quiero bañar y motilar a mi perro", next: "bano" },
      { label: "Necesito cambiar una cita", next: "reprogramar" },
      { label: "¿Me llevan concentrado a la casa?", next: "concentrado" },
    ],
  },
  vacuna: {
    say: "¡Con mucho gusto! ¿Cómo se llama el perrito y cuántos meses tiene?",
    options: [{ label: "Se llama Toby y tiene tres meses", next: "toby" }],
  },
  toby: {
    say: "¡Ay, qué belleza Toby! A los tres meses ya le toca el refuerzo de la vacuna. Mañana le tengo espacio a las diez de la mañana o a las cuatro de la tarde. ¿Cuál le queda mejor?",
    options: [
      { label: "A las cuatro de la tarde", next: "confirma" },
      { label: "¿Cuánto vale?", next: "precio" },
    ],
  },
  precio: {
    say: "La consulta con la vacuna le queda en ochenta y cinco mil pesos, y ahí mismo le entregamos el carné de vacunas. ¿Se la separo mañana a las diez o a las cuatro?",
    options: [{ label: "A las cuatro de la tarde", next: "confirma" }],
  },
  confirma: {
    say: "Listo pues, quedó Toby mañana a las cuatro de la tarde con la doctora Carolina. Ahorita le mando la confirmación por WhatsApp. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  gata: {
    say: "Uy, pobrecita. Cuénteme, ¿ha vomitado o la nota decaída?",
    options: [
      { label: "Sí, vomitó y está muy decaída", next: "urgencia" },
      { label: "No, está normal, solo no come", next: "consulta" },
    ],
  },
  urgencia: {
    say: "Ay no, eso es mejor que la vea la doctora ya mismo. Le paso la llamada a la doctora Carolina, no me cuelgue, un momentico.",
    end: "transfer",
  },
  consulta: {
    say: "Entiendo. Puede ser estrés o algo de la comida, pero es mejor que la revisen. Hoy a las cinco y media le tengo un espacio con la doctora Carolina, y la consulta vale sesenta mil pesos. ¿Se la separo?",
    options: [{ label: "Sí, por favor", next: "confirma_gata" }],
  },
  confirma_gata: {
    say: "Listo pues, quedó su gatica hoy a las cinco y media con la doctora Carolina. Si de aquí a allá empieza a vomitar, nos llama de una, que tenemos urgencias las veinticuatro horas. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  horario: {
    say: "Atendemos de lunes a sábado, de ocho de la mañana a siete de la noche, y para urgencias estamos las veinticuatro horas, todos los días. ¿Le puedo ayudar en algo más?",
    options: MORE.filter((o) => o.next !== "horario"),
  },
  bano: {
    say: "¡Claro que sí! ¿De qué raza es el perrito y qué tan grande es?",
    options: [{ label: "Es un french poodle pequeño", next: "bano_cita" }],
  },
  bano_cita: {
    say: "Ay, qué lindos los poodle. El baño con motilada para un perrito pequeño vale cuarenta y cinco mil pesos, y se demora como hora y media. Mañana le tengo a las nueve de la mañana o a las tres de la tarde. ¿Cuál le sirve?",
    options: [{ label: "A las nueve de la mañana", next: "bano_ok" }],
  },
  bano_ok: {
    say: "Listo pues, quedó el baño mañana a las nueve. Y si quiere, se lo recogemos y se lo llevamos de vuelta a la casa por ocho mil pesos más. ¿Se lo recogemos?",
    options: [
      { label: "Sí, que lo recojan", next: "recoger" },
      { label: "No, yo lo llevo", next: "lo_lleva" },
    ],
  },
  recoger: {
    say: "Hecho. Mañana a las ocho y media pasa el transporte por él, y apenas esté listo y bien perfumado se lo llevamos. Ahorita le mando la confirmación por WhatsApp. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  lo_lleva: {
    say: "Perfecto, entonces lo esperamos mañana a las nueve. Ahorita le mando la confirmación por WhatsApp. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  reprogramar: {
    say: "Claro, con mucho gusto. ¿A nombre de qué mascota está la cita?",
    options: [{ label: "De Max, era mañana a las diez", next: "reprog" }],
  },
  reprog: {
    say: "Ya la encontré: Max, mañana a las diez de la mañana con la doctora Carolina. Se la puedo pasar para el jueves a las diez de la mañana o a las cinco de la tarde. ¿Cuál prefiere?",
    options: [{ label: "El jueves a las cinco", next: "reprog_ok" }],
  },
  reprog_ok: {
    say: "Listo pues, le pasé la cita de Max para el jueves a las cinco de la tarde, y ya le avisé a la doctora. Le llega la confirmación por WhatsApp. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  concentrado: {
    say: "Sí, claro, se lo llevamos. ¿Es para perro o para gato, y de cuántos kilos el bulto?",
    options: [{ label: "Para perro, el bulto de quince kilos", next: "concentrado_precio" }],
  },
  concentrado_precio: {
    say: "El bulto de quince kilos para perro adulto le queda en ciento ochenta mil pesos, y el domicilio es gratis. ¿Se lo mandamos a la misma dirección de la otra vez?",
    options: [{ label: "Sí, a la misma dirección", next: "concentrado_ok" }],
  },
  concentrado_ok: {
    say: "Listo, va para la misma dirección en Envigado y le llega hoy antes de las seis de la tarde. El domiciliario lleva datáfono, por si quiere pagar con tarjeta. ¿Le puedo ayudar en algo más?",
    options: MORE,
  },
  ia: {
    say: "Le cuento un secreto: soy una asistente con inteligencia artificial. Contesto las llamadas de la veterinaria a cualquier hora, agendo las citas, y si es algo delicado, se lo paso a la doctora. ¿Cómo le parece?",
    end: "bye",
  },
  despedida: {
    say: "Con mucho gusto. Que esté muy bien, y un abrazo para el peludito. ¡Chao pues!",
    end: "bye",
  },
};
