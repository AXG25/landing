// Lo que hace cada herramienta que Claude puede usar (las descripciones están
// en cerebro.ts). Regla de oro: todas trabajan solo sobre el chat actual
// (`chat`), nunca sobre un número que diga el modelo. Así, aunque alguien
// engañe al modelo, no puede tocar la llamada ni los datos de otra persona.
//
// Las respuestas de las herramientas son para el modelo (no para el cliente):
// le dicen qué pasó para que él lo explique con sus palabras.

import { REGLAS, TOPES } from './config.ts';
import { espaciosLibres, formatear, isoColombia, validarEspacio } from './agenda.ts';
import { avisar, numeroDe, type Chat } from './salida.ts';
import { NOMBRES_CLIPS, type NombreClip } from './clips.ts';
import { cotizacion, trmDeHoy } from './planes.ts';
import type { Deps, Intervalo } from './tipos.ts';

const MIN = 60_000;
const DIA = 24 * 60 * MIN;
const NO_DISPONIBLE = 'La agenda no está disponible en este momento. Dile que Abiezer le escribe para cuadrar la hora y usa pasar_a_abiezer.';
const AGENDA_CAIDA = 'No pude consultar la agenda en este momento.';
// Herramientas que cambian algo que la persona tiene que saber ya.
const ACCIONES = new Set(['agendar', 'mover_llamada', 'cancelar_llamada', 'pasar_a_abiezer']);

// Para avisarle a Abiezer una sola vez que falta conectar el calendario.
const avisadosSinCalendario = new WeakSet<Deps>();

/** Recorta lo que manda el modelo para guardarlo (nombre, negocio…). */
const corto = (v: unknown, max = 120) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

export function crearHerramientas(d: Deps, chat: Chat) {
  const enlace = `https://wa.me/${numeroDe(chat.destino)}`;

  /** El calendario, o null después de avisarle a Abiezer (una vez) que falta conectarlo. */
  async function calendario() {
    if (d.cal) return d.cal;
    if (!avisadosSinCalendario.has(d)) {
      avisadosSinCalendario.add(d);
      await avisar(d, 'Helpy no puede agendar todavía: falta conectar el calendario (GOOGLE_CUENTA_ROBOT, CALENDARIO_PRINCIPAL y CALENDARIO_LLAMADAS). Mientras tanto le digo a la gente que tú le escribes.');
    }
    return null;
  }

  /** Lo ocupado en el calendario de aquí a 15 días, o null si el calendario falló. */
  async function ocupados(): Promise<Intervalo[] | null> {
    const ahora = d.ahora();
    try {
      return await d.cal!.ocupados(ahora, new Date(ahora.getTime() + (REGLAS.maxDias + 1) * DIA));
    } catch (error) {
      console.error('Calendario caído:', error);
      await avisar(d, `El calendario no respondió mientras atendía a ${enlace}. Revisa que tu calendario siga compartido con la cuenta robot de Helpy.`);
      return null;
    }
  }

  async function nombreDelChat() {
    return (await d.db.contactoDe(chat.jid))?.nombre ?? `+${numeroDe(chat.destino)}`;
  }

  const acciones: Record<string, (input: any) => Promise<string>> = {
    async ver_horarios({ dia }) {
      if (!(await calendario())) return NO_DISPONIBLE;
      if (dia !== null && !/^\d{4}-\d{2}-\d{2}$/.test(String(dia))) return 'Día inválido: usa el formato 2026-12-11.';
      const libres = await ocupados();
      if (!libres) return AGENDA_CAIDA;
      const espacios = espaciosLibres(d.ahora(), libres, dia ?? undefined);
      if (espacios.length === 0)
        return dia ? 'Ese día no hay espacios (puede ser fin de semana, estar lleno o pasar de 14 días).' : 'No hay espacios libres en los próximos 14 días.';
      return `Espacios libres (dile a la persona el día y la hora; a agendar pásale el valor después de la flecha):\n${espacios.map((e) => `- ${formatear(e)} → ${isoColombia(e)}`).join('\n')}`;
    },

    async agendar({ inicio, nombre, negocio, necesidad }) {
      const cal = await calendario();
      if (!cal) return NO_DISPONIBLE;
      const activa = await d.db.llamadaActiva(chat.jid);
      if (activa) return `Ya tiene una llamada agendada el ${formatear(activa.inicio)}. Si quiere otra hora, usa mover_llamada.`;
      const libres = await ocupados();
      if (!libres) return AGENDA_CAIDA;
      const v = validarEspacio(String(inicio), d.ahora(), libres);
      if (!v.ok) return `No se agendó: ${v.motivo}`;

      const datos = { nombre: corto(nombre), negocio: corto(negocio), necesidad: corto(necesidad, 300) };
      await d.db.guardarContacto(chat.jid, Object.fromEntries(Object.entries(datos).filter(([, x]) => x)));
      const fin = new Date(v.inicio.getTime() + REGLAS.duracionMin * MIN);
      const evento = {
        inicio: v.inicio, fin,
        titulo: `Llamada AXG25 · ${datos.nombre ?? 'cliente'}${datos.negocio ? ` (${datos.negocio})` : ''}`,
        descripcion: `WhatsApp: +${numeroDe(chat.destino)}\nNecesita: ${datos.necesidad ?? '—'}\nChat: ${enlace}\n\nAgendada por Helpy.`,
        // Si Google tarda, el evento pudo quedar creado: al reintentar con la misma
        // clave, el script devuelve ese evento en vez de crear otro.
        clave: `${chat.jid}|${isoColombia(v.inicio)}`,
      };
      let eventoId: string | null = null;
      for (let intento = 1; intento <= 2 && !eventoId; intento++) {
        try {
          eventoId = await cal.crear(evento);
        } catch (error) {
          if (String(error).includes('ocupado')) return 'Ese espacio se acaba de ocupar. Consulta ver_horarios y ofrece otro.';
          console.error(`No se pudo crear el evento (intento ${intento}):`, error);
        }
      }
      if (!eventoId) {
        await avisar(d, `El calendario falló al agendar a ${enlace} (${formatear(v.inicio)}). Mira si quedó un evento a esa hora en tu calendario y revisa que siga compartido con la cuenta robot de Helpy.`);
        return AGENDA_CAIDA;
      }
      try {
        await d.db.crearLlamada(chat.jid, eventoId, v.inicio);
      } catch (error) {
        // La base de datos no deja dos llamadas agendadas: se deshace el evento recién creado.
        await cal.cancelar(eventoId).catch(() => {});
        throw error;
      }
      await avisar(d, `📅 Nueva llamada: ${datos.nombre ?? 'sin nombre'}${datos.negocio ? ` (${datos.negocio})` : ''}, ${formatear(v.inicio)}. ${enlace}`);
      // La nota de voz «agendada» sale siempre, sin depender de que el modelo la pida.
      h.clipPendiente = 'agendada';
      return `Agendada para el ${formatear(v.inicio)}. Confírmale el día y la hora.`;
    },

    async mover_llamada({ inicio }) {
      const cal = await calendario();
      if (!cal) return NO_DISPONIBLE;
      const activa = await d.db.llamadaActiva(chat.jid);
      if (!activa) return 'No tiene ninguna llamada agendada. Usa ver_horarios y agendar.';
      const libres = await ocupados();
      if (!libres) return AGENDA_CAIDA;
      // Su propia llamada no cuenta como ocupada.
      const otros = libres.filter((o) => o.inicio.getTime() !== activa.inicio.getTime());
      const v = validarEspacio(String(inicio), d.ahora(), otros);
      if (!v.ok) return `No se movió: ${v.motivo}`;
      try {
        await cal.mover(activa.eventoId, v.inicio, new Date(v.inicio.getTime() + REGLAS.duracionMin * MIN));
      } catch (error) {
        console.error('No se pudo mover el evento:', error);
        await avisar(d, `El calendario falló al mover la llamada de ${enlace}.`);
        return AGENDA_CAIDA;
      }
      // Nueva hora: cuenta como agendada ahora y los recordatorios vuelven a salir.
      await d.db.actualizarLlamada(activa.id, { inicio: v.inicio, creada: d.ahora(), recordadoDia: false, recordadoHora: false });
      await avisar(d, `🔁 ${await nombreDelChat()} movió su llamada: ${formatear(activa.inicio)} → ${formatear(v.inicio)}. ${enlace}`);
      return `Movida al ${formatear(v.inicio)}. Confírmale la nueva hora.`;
    },

    async cancelar_llamada() {
      const cal = await calendario();
      if (!cal) return NO_DISPONIBLE;
      const activa = await d.db.llamadaActiva(chat.jid);
      if (!activa) return 'No tiene ninguna llamada agendada.';
      try {
        await cal.cancelar(activa.eventoId);
      } catch (error) {
        console.error('No se pudo cancelar el evento:', error);
        await avisar(d, `El calendario falló al cancelar la llamada de ${enlace}.`);
        return AGENDA_CAIDA;
      }
      await d.db.actualizarLlamada(activa.id, { estado: 'cancelada' });
      await avisar(d, `❌ ${await nombreDelChat()} canceló su llamada del ${formatear(activa.inicio)}. ${enlace}`);
      return 'Cancelada. Pregúntale si quiere otra hora.';
    },

    async guardar_datos({ nombre, negocio, necesidad, nota }) {
      const c = await d.db.contactoDe(chat.jid);
      const notas = corto(nota, 300) ? [c?.notas, corto(nota, 300)].filter(Boolean).join(' · ').slice(-1000) : undefined;
      const campos = { nombre: corto(nombre), negocio: corto(negocio), necesidad: corto(necesidad, 300) };
      await d.db.guardarContacto(chat.jid, { ...Object.fromEntries(Object.entries(campos).filter(([, x]) => x)), notas });
      return 'Guardado.';
    },

    async enviar_nota_de_voz({ clip }) {
      if (!NOMBRES_CLIPS.includes(clip)) return 'Ese clip no existe.';
      if (h.clipPendiente) return 'No enviada: ya va una nota de voz en esta respuesta.';
      // Como mucho una nota de voz cada `vozCada` mensajes de Helpy.
      const historial = await d.db.historial(chat.jid, 40);
      const deHelpi = historial.filter((m) => m.quien === 'helpi');
      const ultimaVoz = deHelpi.findLastIndex((m) => m.audio);
      if (ultimaVoz >= 0 && deHelpi.length - 1 - ultimaVoz < TOPES.vozCada) return 'No enviada: muy seguido.';
      h.clipPendiente = clip as NombreClip;
      return 'Listo: la nota de voz sale después de tu texto.';
    },

    async pasar_a_abiezer({ motivo, seguir }) {
      if (!seguir) await d.db.guardarContacto(chat.jid, { estado: 'pausado', silencioHasta: null });
      const despues = seguir ? 'Helpy sigue resolviendo sus dudas mientras tanto' : 'Helpy ya no responde en ese chat';
      await avisar(d, `🙋 ${await nombreDelChat()} necesita que le escribas: ${corto(motivo, 300) ?? 'sin motivo'}. ${despues}. ${enlace}`);
      return seguir
        ? 'Aviso enviado: Abiezer ya sabe y le escribe pronto. Díselo sin «listo» ni nada que suene a que ya lo aprobó. Sigue resolviendo sus dudas, pero eso lo decide él: no lo prometas ni vuelvas a ofrecerlo.'
        : 'Aviso enviado: Abiezer queda a cargo. Dile que él le escribe pronto.';
    },

    async cotizar({ clientes_al_mes }) {
      return cotizacion(clientes_al_mes, () => trmDeHoy());
    },
  };

  const h = {
    /** El clip de este turno (se envía después del texto). */
    clipPendiente: null as NombreClip | null,
    /** ¿Agendó, movió, canceló o pasó el chat en este turno? Entonces la respuesta sale sí o sí. */
    actuo: false,
    async ejecutar(nombre: string, input: any): Promise<string> {
      const accion = acciones[nombre];
      if (ACCIONES.has(nombre)) h.actuo = true;
      return accion ? accion(input ?? {}) : 'Herramienta desconocida.';
    },
  };
  return h;
}
