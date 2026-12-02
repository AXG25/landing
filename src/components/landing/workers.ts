export type Shape = "circle" | "squircle" | "pill" | "square";
export type Prop = "calendar" | "notepad" | "bubble" | "headset" | "bag" | "boxes" | "plus";

export type Worker = {
  id: string;
  name: string;
  role: string;
  short: string;
  shape: Shape;
  prop: Prop;
  color: string; // css var name
  trait: string;
  does: string[];
  // synthetic sample, labelled "Ejemplo" where shown
  chat: { from: "cliente" | "worker"; text: string }[];
};

export const WORKERS: Worker[] = [
  {
    id: "sofi",
    name: "Sofi",
    role: "Recepcionista",
    short: "Recepcionista",
    shape: "circle",
    prop: "calendar",
    color: "var(--sun)",
    trait: "Nunca se le olvida una cita.",
    does: ["Muestra los horarios libres y separa la cita", "Confirma y manda recordatorio antes", "Reprograma o cancela sin molestarte"],
    chat: [
      { from: "cliente", text: "¿Tienen turno hoy en la tarde para corte y barba?" },
      { from: "worker", text: "Hoy a las 4:00 pm con Andrés. ¿Te lo separo? Te escribo una hora antes para recordarte." },
    ],
  },
  {
    id: "tono",
    name: "Toño",
    role: "Toma pedidos",
    short: "Pedidos",
    shape: "squircle",
    prop: "notepad",
    color: "var(--tomato)",
    trait: "Suma rápido y no se equivoca de dirección.",
    does: ["Muestra la carta y explica cada plato", "Arma el pedido, suma el total y pide la dirección", "Te lo pasa listo a ti o a la cocina"],
    chat: [
      { from: "cliente", text: "¿Me mandan 2 bandejas paisas a la 43 con 10?" },
      { from: "worker", text: "¡Listo! Son $76.000 con domicilio. ¿Con jugo de mora o gaseosa?" },
    ],
  },
  {
    id: "lia",
    name: "Lía",
    role: "Resuelve dudas",
    short: "Dudas",
    shape: "pill",
    prop: "bubble",
    color: "var(--cobalt)",
    trait: "Paciencia infinita para la misma pregunta.",
    does: ["Precios, horarios, ubicación y pagos", "Preguntas antes de un tatuaje o un tratamiento", "Si no sabe algo, te pasa la conversación"],
    chat: [
      { from: "cliente", text: "¿Cuánto vale línea fina en el antebrazo, unos 12 cm?" },
      { from: "worker", text: "Depende del detalle; es una sesión de unas 3 horas. ¿Me mandas tu referencia y te cotizo?" },
    ],
  },
  {
    id: "ramiro",
    name: "Ramiro",
    role: "Contesta llamadas",
    short: "Llamadas",
    shape: "circle",
    prop: "headset",
    color: "var(--mint)",
    trait: "Contesta al primer timbre, también a las 3 a. m.",
    does: ["Atiende llamadas con voz natural", "Agenda, toma recados o resuelve la duda", "Te deja el resumen de cada llamada"],
    chat: [
      { from: "cliente", text: "(llamada) Buenas, ¿atienden urgencias odontológicas hoy?" },
      { from: "worker", text: "Sí, tenemos espacio a las 6:30 pm. ¿Le reservo a su nombre?" },
    ],
  },
  {
    id: "vale",
    name: "Vale",
    role: "Administra tu tienda online",
    short: "Tienda online",
    shape: "squircle",
    prop: "bag",
    color: "var(--lilac)",
    trait: "Revisa la tienda mientras tú duermes.",
    does: ["Responde a compradores y sigue pedidos", "Actualiza productos, precios y estados", "Avisa de pagos, envíos y devoluciones"],
    chat: [
      { from: "cliente", text: "Pagué ayer y no me ha llegado la guía de envío." },
      { from: "worker", text: "Tu pedido ya salió. La guía es la 70012345; llega mañana antes de las 6 pm." },
    ],
  },
  {
    id: "beto",
    name: "Beto",
    role: "Controla tu inventario",
    short: "Inventario",
    shape: "square",
    prop: "boxes",
    color: "var(--tangerine)",
    trait: "Sabe cuánto queda de todo. Siempre.",
    does: ["Descuenta lo que se vende en tiempo real", "Te avisa antes de que algo se acabe", "Te arma la lista de compras"],
    chat: [
      { from: "worker", text: "Quedan 6 bolsas de arroz: alcanza hasta el jueves. ¿Te agrego 20 al pedido del proveedor?" },
      { from: "cliente", text: "Sí, agrégalas." },
    ],
  },
];
