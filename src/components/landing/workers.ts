export type Shape = "circle" | "squircle" | "pill" | "square";
export type Prop = "calendar" | "notepad" | "bubble" | "headset" | "bag" | "boxes";

export type Look = {
  eyes: "round" | "lashes" | "lidded" | "small" | "happy";
  brows?: "thick" | "bushy" | "grey" | "raised";
  hair?: "ponytail" | "cap" | "tufts" | "curls" | "beret";
  glasses?: boolean;
  mustache?: boolean;
  blush?: boolean;
  mark?: boolean;
  pencil?: boolean;
  mouth: "smile" | "grin" | "teeth" | "calm" | "talk" | "smirk";
  tilt: number;
  left: "wave" | "down" | "hip" | "none";
  right: "hold" | "down" | "none";
};

export type Worker = {
  id: string;
  name: string;
  role: string;
  short: string;
  shape: Shape;
  prop: Prop;
  color: string; // css var
  look: Look;
  trait: string;
  does: string[];
  // synthetic sample, labelled "Ilustrativo" where shown
  chat: { from: "cliente" | "worker"; text: string }[];
};

export const WORKERS: Worker[] = [
  {
    id: "mafe",
    name: "Mafe",
    role: "Recepcionista",
    short: "Recepcionista",
    shape: "circle",
    prop: "calendar",
    color: "var(--sun)",
    look: { eyes: "lashes", hair: "ponytail", blush: true, mouth: "grin", tilt: 0, left: "wave", right: "hold" },
    trait: "Saluda a cada cliente por su nombre.",
    does: ["Muestra los horarios libres y separa la cita", "Confirma y manda recordatorio antes", "Reprograma o cancela sin que tengas que soltar lo que estás haciendo"],
    chat: [
      { from: "cliente", text: "Hola, soy Camilo. ¿Tienen turno hoy en la tarde para corte y barba?" },
      { from: "worker", text: "¡Hola, Camilo! Hoy a las 4:00 pm hay espacio con Andrés. ¿Te lo separo? Una horita antes te escribo para recordarte." },
    ],
  },
  {
    id: "jhon-fredy",
    name: "Jhon Fredy",
    role: "Toma pedidos",
    short: "Pedidos",
    shape: "squircle",
    prop: "notepad",
    color: "var(--tomato)",
    look: { eyes: "lidded", brows: "thick", hair: "cap", mouth: "teeth", tilt: -4, left: "down", right: "hold" },
    trait: "Le dice “vecino” a todo el mundo.",
    does: ["Muestra la carta y explica cada plato", "Arma el pedido, suma el total y pide la dirección", "Se lo pasa listo a tu cocina o a tu equipo"],
    chat: [
      { from: "cliente", text: "¿Me mandan 2 bandejas paisas a la 43 con 10?" },
      { from: "worker", text: "¡Listo, vecino! Son $76.000 con domicilio. ¿Con jugo de mora o gaseosa?" },
    ],
  },
  {
    id: "hernando",
    name: "Don Hernando",
    role: "Asesor",
    short: "Asesor",
    shape: "pill",
    prop: "bubble",
    color: "var(--cobalt)",
    look: { eyes: "small", brows: "grey", hair: "tufts", glasses: true, mouth: "calm", tilt: 2, left: "none", right: "none" },
    trait: "Explica las cosas dos veces, y con gusto.",
    does: ["Precios, horarios, ubicación y formas de pago", "Preguntas antes de un tatuaje o un tratamiento", "Si no sabe algo, le pasa la conversación a tu equipo"],
    chat: [
      { from: "cliente", text: "¿Cuánto vale línea fina en el antebrazo, unos 12 cm?" },
      { from: "worker", text: "Depende del detalle; es una sesión de unas 3 horas. ¿Me manda su referencia y le cotizo?" },
    ],
  },
  {
    id: "yuli",
    name: "Yuli",
    role: "Contesta llamadas",
    short: "Llamadas",
    shape: "circle",
    prop: "headset",
    color: "var(--mint)",
    look: { eyes: "round", brows: "raised", hair: "curls", blush: true, mouth: "talk", tilt: -3, left: "hip", right: "down" },
    trait: "Contesta al primer timbre, también a las 3 a. m.",
    does: ["Atiende llamadas con voz natural", "Agenda, toma recados o resuelve la duda", "Si es algo delicado, te pasa la llamada a ti"],
    chat: [
      { from: "cliente", text: "(llamada) Buenas, ¿atienden urgencias odontológicas hoy?" },
      { from: "worker", text: "¡Claro que sí, señora! Le tengo espacio hoy a las 6:30 pm. ¿Se lo reservo a su nombre?" },
    ],
  },
  {
    id: "manuela",
    name: "Manuela",
    role: "Administra tu tienda online",
    short: "Tienda online",
    shape: "squircle",
    prop: "bag",
    color: "var(--lilac)",
    look: { eyes: "happy", hair: "beret", mark: true, blush: true, mouth: "smirk", tilt: 4, left: "hip", right: "hold" },
    trait: "Tiene la tienda al día, hasta de madrugada.",
    does: ["Responde a compradores y sigue pedidos", "Actualiza productos, precios y estados", "Avisa de pagos, envíos y devoluciones"],
    chat: [
      { from: "cliente", text: "Pagué ayer y no me ha llegado la guía de envío." },
      { from: "worker", text: "¡Ya va en camino! Tu guía es la 70012345 y llega mañana antes de las 6 pm. Gracias por comprarnos." },
    ],
  },
  {
    id: "jairo",
    name: "Don Jairo",
    role: "Controla tu inventario",
    short: "Inventario",
    shape: "square",
    prop: "boxes",
    color: "var(--tangerine)",
    look: { eyes: "round", brows: "bushy", mustache: true, pencil: true, mouth: "smile", tilt: 0, left: "down", right: "hold" },
    trait: "Cuenta las cajas dos veces antes de avisar.",
    does: ["Descuenta lo que se vende en tiempo real", "Te avisa antes de que algo se acabe", "Te arma la lista de compras"],
    chat: [
      { from: "worker", text: "Quedan 6 bolsas de arroz: alcanza hasta el jueves. ¿Le agrego 20 al pedido del proveedor?" },
      { from: "cliente", text: "Sí, agréguelas." },
    ],
  },
];
