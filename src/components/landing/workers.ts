import { FERNANDO_GREETING, FERNANDO_NOTE } from "@/lib/fernando";
import { JAIRO_GREETING, JAIRO_NOTE } from "@/lib/jairo";
import { JHON_GREETING, JHON_NOTE } from "@/lib/jhon";
import { MAFE_GREETING, MAFE_NOTE } from "@/lib/mafe";
import { MANUELA_GREETING, MANUELA_NOTE } from "@/lib/manuela";

export type Worker = {
  id: string;
  name: string;
  role: string;
  short: string;
  color: string; // css var
  call?: true; // the sample is a phone call, not a chat
  trait: string;
  does: string[];
  // synthetic sample, labelled "Ilustrativo" where shown
  chat: { from: "cliente" | "worker"; text: string }[];
  // live demo ("Probar a …"): served by /api/demo/<id>
  demo?: { place: string; greeting: string; suggestions: string[]; note?: string }; // note: what the voice note says, public/audio/notas/<id>.mp3
};

export const WORKERS: Worker[] = [
  {
    id: "mafe",
    name: "Mafe",
    role: "Recepcionista",
    short: "Recepcionista",
    color: "var(--sun)",
    trait: "Saluda a cada cliente por su nombre.",
    demo: {
      place: "Piel Serena",
      greeting: MAFE_GREETING,
      note: MAFE_NOTE,
      suggestions: ["¿Qué servicios tienen?", "Quiero agendar una limpieza facial", "¿Qué debo hacer antes de un peeling?"],
    },
    does: ["Muestra los horarios libres y separa la cita", "Confirma y manda recordatorio antes", "Reprograma o cancela sin que tengas que soltar lo que estás haciendo"],
    chat: [
      { from: "cliente", text: "Hola, soy Camilo. ¿Tienen turno hoy en la tarde para corte y barba?" },
      { from: "worker", text: "¡Hola, Camilo! Hoy a las 4:00 pm hay espacio con Andrés. ¿Te lo separo? Una horita antes te escribo para recordarte." },
    ],
  },
  {
    id: "jhon",
    name: "Jhon",
    role: "Pedidos",
    short: "Pedidos",
    color: "var(--tomato)",
    trait: "Toma un pedido completo en menos de un minuto, y no se le olvida ni la salsa.",
    demo: {
      place: "Horno Rojo Pizzería",
      greeting: JHON_GREETING,
      note: JHON_NOTE,
      suggestions: ["¿Qué pizzas tienen?", "Quiero una familiar a domicilio", "¿Cuánto cuesta el domicilio?"],
    },
    does: ["Muestra la carta y explica cada plato", "Arma el pedido, suma el total y pide la dirección", "Se lo pasa listo a tu cocina o a tu equipo"],
    chat: [
      { from: "cliente", text: "¿Me mandan 2 bandejas paisas a la 43 con 10?" },
      { from: "worker", text: "¡Listo! 2 bandejas paisas, $76.000 con domicilio, llegan en unos 35 minutos. ¿Con jugo de mora o gaseosa?" },
    ],
  },
  {
    id: "fernando",
    name: "Fernando",
    role: "Asesor",
    short: "Asesor",
    color: "var(--cobalt)",
    trait: "Explica las cosas dos veces, y con gusto.",
    demo: {
      place: "Aguja Azul Tattoo",
      greeting: FERNANDO_GREETING,
      note: FERNANDO_NOTE,
      suggestions: ["¿Cuánto vale un tatuaje pequeño?", "¿Cómo me preparo para mi primer tatuaje?", "¿Cómo cuido un tatuaje nuevo?"],
    },
    does: ["Precios, horarios, ubicación y formas de pago", "Lo que hay que saber antes de un servicio: cómo prepararse, cuánto dura y qué cuidados tener", "Si no sabe algo, le pasa la conversación a tu equipo"],
    chat: [
      { from: "cliente", text: "¿Cuánto vale una rosa a color en el antebrazo, de unos 12 cm?" },
      { from: "worker", text: "Desde $350.000, en una sola sesión de unas 3 horas. ¿Me manda su referencia y le doy el precio exacto?" },
    ],
  },
  {
    id: "yuli",
    name: "Yuli",
    role: "Telefonista",
    short: "Llamadas",
    color: "var(--mint)",
    call: true,
    trait: "Contesta al primer timbre, también a las 3 a. m.",
    does: ["Atiende llamadas con voz natural", "Agenda, toma recados o resuelve la duda", "Si es algo delicado, te pasa la llamada a ti"],
    chat: [
      { from: "cliente", text: "Buenas, ¿atienden urgencias odontológicas hoy?" },
      { from: "worker", text: "¡Claro que sí, señora! Le tengo espacio hoy a las 6:30 pm. ¿Se lo reservo a su nombre?" },
    ],
  },
  {
    id: "manuela",
    name: "Manuela",
    role: "Tendera",
    short: "Tienda online",
    color: "var(--lilac)",
    trait: "Tiene la tienda al día, hasta de madrugada.",
    demo: {
      place: "Lila Activa",
      greeting: MANUELA_GREETING,
      note: MANUELA_NOTE,
      suggestions: ["¿Dónde va mi pedido 1043?", "¿Qué talla de leggings me sirve?", "Quiero cambiar una talla"],
    },
    does: ["Responde a compradores y sigue pedidos", "Actualiza productos, precios y estados", "Avisa de pagos, envíos y devoluciones"],
    chat: [
      { from: "cliente", text: "Pagué ayer y no me ha llegado la guía de envío." },
      { from: "worker", text: "¡Ya va en camino! Tu guía es la 70012345 y llega mañana antes de las 6 pm. Gracias por comprarnos." },
    ],
  },
  {
    id: "jairo",
    name: "Jairo",
    role: "Bodeguero",
    short: "Inventario",
    color: "var(--tangerine)",
    trait: "Cuenta las cajas dos veces antes de avisar que algo se va a acabar.",
    demo: {
      place: "Minimercado La Despensa",
      greeting: JAIRO_GREETING,
      note: JAIRO_NOTE,
      suggestions: ["¿Qué se está acabando?", "Vendí 5 bolsas de leche", "Ármeme el pedido de la semana"],
    },
    does: ["Descuenta lo que se vende en tiempo real", "Te avisa antes de que algo se acabe", "Te arma la lista de compras"],
    chat: [
      { from: "worker", text: "Quedan 6 bolsas de arroz: alcanza hasta el jueves. ¿Le agrego 20 al pedido del proveedor?" },
      { from: "cliente", text: "Sí, agréguelas." },
    ],
  },
];
