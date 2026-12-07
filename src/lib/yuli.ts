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

// prices and times in words: the voice reads them as written
export const YULI_CALL: Record<string, CallNode> = {
  inicio: {
    say: "Veterinaria La Manada, buenas tardes, le habla Yuli. ¿En qué le puedo colaborar?",
    options: [
      { label: "Quiero una cita para vacunar a mi perrito", next: "vacuna" },
      { label: "Mi gata no quiere comer desde ayer", next: "gata" },
      { label: "¿A qué horas atienden?", next: "horario" },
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
    options: [
      { label: "¿Usted es una persona o una máquina?", next: "ia" },
      { label: "No, eso era todo. ¡Gracias!", next: "despedida" },
    ],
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
    options: [
      { label: "¿Usted es una persona o una máquina?", next: "ia" },
      { label: "No, eso era todo. ¡Gracias!", next: "despedida" },
    ],
  },
  horario: {
    say: "Atendemos de lunes a sábado, de ocho de la mañana a siete de la noche, y para urgencias estamos las veinticuatro horas, todos los días. ¿Le separo una cita?",
    options: [
      { label: "Sí, para vacunar a mi perrito", next: "vacuna" },
      { label: "¿Usted es una persona o una máquina?", next: "ia" },
    ],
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
