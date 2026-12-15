// El corazón de Helpy: qué hacer con cada mensaje que llega.
//
//   alRecibir(e)  decide quién escribió (el cliente, Abiezer o el eco de Helpy)
//                 y qué pasa con el chat (ver estado.ts). Si toca responder,
//                 pone el mensaje en la cola (espera a que el cliente termine).
//   turno(…)      una respuesta completa: marca leído, transcribe audios,
//                 piensa con Claude, revisa la respuesta (guardia) y la envía
//                 en burbujas con «escribiendo…».
//
// Privacidad: si alguien escribe sin 📲 y Helpy no lo conoce, no se guarda
// nada. Lo mismo con los chats personales de Abiezer.

import { EMOJI, TOPES } from './config.ts';
import { decidir } from './estado.ts';
import { Cola } from './humano.ts';
import { FRASE_SEGURA, FRASE_SEGURA_AGENDADA, notaDeReintento, revisarSalida } from './guardia.ts';
import { pensar } from './cerebro.ts';
import { INSTRUCCIONES, contextoDelTurno } from './prompt.ts';
import { crearHerramientas } from './herramientas.ts';
import { avisar, enLinea, enviarClip, enviarTexto, esEco, numeroDe } from './salida.ts';
import { formatear, isoColombia } from './agenda.ts';
import type { Contacto, Deps, Entrante } from './tipos.ts';

const ERROR_AL_CLIENTE = 'Uy, se me enredó algo. Ya le aviso a Abiezer para que te escriba.';
const SOLO_TEXTO_Y_VOZ = 'Por aquí leo texto, notas de voz y fotos, pero eso no lo alcancé a ver 🙂 ¿Me cuentas por escrito?';
const AUDIO_NO_ENTENDIDO = 'Uy, no te alcancé a entender el audio. ¿Me lo repites o me escribes?';
const MAX_VISTOS = 2000; // ids recientes que se recuerdan para no procesar dos veces el mismo mensaje

export function crearConversacion(d: Deps) {
  const cola = new Cola((jid, lote) => turno(jid, lote), d.esperaMs);
  const vistos = new Set<string>();
  let diaAvisoGasto: string | null = null;

  const hoy = () => isoColombia(d.ahora()).slice(0, 10);
  const quien = (c: Contacto) => c.nombre ?? `+${numeroDe(c.destino)}`;
  const enlace = (c: Contacto) => `https://wa.me/${numeroDe(c.destino)}`;

  /** Guarda en el historial lo que dijo el cliente. */
  const guardar = (jid: string, e: Entrante, texto: string, audio: boolean) =>
    d.db.guardarMensaje(jid, { quien: 'cliente', texto: texto.slice(0, TOPES.largoMax), audio, fecha: e.fecha, waId: e.id });
  /** Lo guarda tal cual llegó (sin transcribir), cuando Helpy no va a responder. */
  const guardarCrudo = (jid: string, e: Entrante) =>
    guardar(jid, e, e.tipo === 'imagen' ? conPie('(foto)', e) : e.texto || (e.tipo === 'audio' ? '(nota de voz)' : '(sticker o archivo)'), e.tipo === 'audio');
  /** Lo que se guarda de una foto: lo que se ve y el texto que la acompaña. */
  const conPie = (foto: string, e: Entrante) => (e.texto ? `${foto} ${e.texto}` : foto);

  async function alRecibir(e: Entrante): Promise<void> {
    // WhatsApp a veces avisa dos veces el mismo mensaje.
    if (vistos.has(e.id)) return;
    vistos.add(e.id);
    if (vistos.size > MAX_VISTOS) vistos.delete(vistos.values().next().value!);
    try {
      // El mismo chat puede llegar como "…@lid" o con el número: se usa el que ya está guardado.
      const guardado = await d.db.contactoPor(e.jid, e.destino);
      if (guardado && guardado.jid !== e.jid) e = { ...e, jid: guardado.jid };
      if (!e.deMi) await alEscribirCliente(e);
      else if (!(await esEco(d, e))) await alEscribirAbiezer(e);
    } catch (error) {
      console.error('Error al procesar un mensaje:', error);
    }
  }

  async function alEscribirCliente(e: Entrante) {
    const ahora = d.ahora();
    // Alguien que Helpy no conoce y no trae 📲: no es asunto de Helpy.
    if (!(await d.db.contactoDe(e.jid)) && !e.texto.includes(EMOJI.arranca)) return;
    const c = await d.db.contacto(e.jid, e.destino);
    const dec = decidir(c, { quien: 'cliente', texto: e.texto }, ahora);
    if (dec.estado === 'inactivo') return;

    // Límites anti-abuso: demasiados mensajes en una hora o uno larguísimo.
    if (dec.estado === 'activo') {
      const largo = e.texto.length > TOPES.largoMax;
      const enLaHora = await d.db.contarDelCliente(e.jid, new Date(ahora.getTime() - 3600_000));
      if (largo || enLaHora >= TOPES.mensajesHora) {
        await d.db.guardarContacto(e.jid, { estado: 'pausado', silencioHasta: null });
        await guardarCrudo(e.jid, e);
        await avisar(d, `⚠️ Pausé a Helpy en el chat de ${quien(c)}: ${largo ? 'mandó un mensaje larguísimo' : 'mandó demasiados mensajes en una hora'}. Revísalo: ${enlace(c)} — si todo está bien, manda 📲 ahí.`);
        return;
      }
    }

    await d.db.guardarContacto(e.jid, { estado: dec.estado, silencioHasta: dec.silencioHasta });
    if (dec.responder) cola.encolar(e.jid, e);
    else await guardarCrudo(e.jid, e); // chat pausado o Abiezer hablando: solo se guarda
  }

  async function alEscribirAbiezer(e: Entrante) {
    const anterior = await d.db.contactoDe(e.jid);
    const conEmoji = e.texto.includes(EMOJI.para) || e.texto.includes(EMOJI.arranca);
    // Un chat personal de Abiezer (Helpy nunca estuvo ahí): no se toca ni se guarda.
    if (!anterior && !conEmoji) return;
    const c = anterior ?? (await d.db.contacto(e.jid, e.destino));
    const dec = decidir(c, { quien: 'abiezer', texto: e.texto }, d.ahora());
    await d.db.guardarContacto(e.jid, { estado: dec.estado, silencioHasta: dec.silencioHasta });
    if (c.estado !== 'inactivo' || dec.estado !== 'inactivo')
      await d.db.guardarMensaje(e.jid, {
        quien: 'abiezer', texto: e.texto || '(nota de voz o archivo)', audio: e.tipo === 'audio', fecha: e.fecha, waId: e.id,
      });

    if (dec.retomar) {
      let nota = 'Abiezer te devolvió el chat: retoma la conversación con un mensaje corto.';
      const ultima = await d.db.ultimaLlamada(e.jid);
      if (ultima?.estado === 'terminada')
        nota += ` La llamada del ${formatear(ultima.inicio)} ya pasó: si la persona no se conectó, ofrécele otro horario; si ya hablaron, sigue lo que Abiezer haya escrito.`;
      await turno(e.jid, [], nota);
    }
  }

  async function turno(jid: string, lote: Entrante[], nota?: string): Promise<void> {
    const c = await d.db.contactoDe(jid);
    if (!c) return;
    const chat = { jid, destino: c.destino };
    const ahora = d.ahora();

    // Mientras se esperaba a que el cliente terminara, Abiezer pudo pausar o escribir.
    const callado = c.silencioHasta !== null && c.silencioHasta > ahora;
    if (c.estado !== 'activo' || (callado && !nota)) {
      for (const e of lote) await guardarCrudo(jid, e);
      return;
    }

    let usd = 0;
    try {
      // 1. Chulitos azules.
      for (const e of lote) await d.evo.marcarLeido(e.clave).catch((err) => console.error('marcarLeido:', err));

      // 2–4. Audios y fotos a texto, y todo al historial.
      const agotado = (await d.db.sumarGasto(hoy(), 0)) >= TOPES.gastoDiarioUsd;
      let entendidos = 0;
      let audiosFallidos = 0;
      for (const e of lote) {
        if (e.tipo === 'audio') {
          try {
            await guardar(jid, e, await d.transcribir(e.base64 ?? (await d.evo.base64DeMedia(e.clave))), true);
            entendidos++;
          } catch (error) {
            console.error('No se pudo transcribir:', error);
            audiosFallidos++;
            await guardar(jid, e, '(nota de voz que no se pudo entender)', true);
          }
        } else if (e.tipo === 'imagen') {
          try {
            // Sin presupuesto no se gasta en verla: se guarda y Helpy no responde (paso 5).
            if (agotado) throw new Error('sin presupuesto');
            const v = await d.verImagen(e.base64 ?? (await d.evo.base64DeMedia(e.clave)));
            usd += v.usd;
            await guardar(jid, e, conPie(`(foto: ${v.texto})`, e), false);
            entendidos++;
          } catch (error) {
            if (!agotado) console.error('No se pudo ver la foto:', error);
            await guardar(jid, e, conPie('(foto que no se pudo ver)', e), false);
            if (e.texto || agotado) entendidos++;
          }
        } else if (e.tipo === 'otro') {
          await guardar(jid, e, '(sticker o archivo)', false);
        } else {
          await guardar(jid, e, e.texto, false);
          entendidos++;
        }
      }
      // Nada que leer (solo stickers o audios que no se entendieron): respuesta fija, sin Claude.
      if (lote.length > 0 && entendidos === 0) {
        await enLinea(d, chat, async () => {
          if (audiosFallidos > 0) {
            await enviarClip(d, chat, 'no_entendi');
            await enviarTexto(d, chat, AUDIO_NO_ENTENDIDO);
          } else {
            await enviarTexto(d, chat, SOLO_TEXTO_Y_VOZ);
          }
        });
        return;
      }

      // 5. Tope de gasto diario en Claude.
      if (agotado) {
        if (diaAvisoGasto !== hoy()) {
          diaAvisoGasto = hoy();
          await avisar(d, `💸 Se acabó el presupuesto de hoy para Claude (USD ${TOPES.gastoDiarioUsd}). Helpy no responde en ningún chat hasta mañana: revisa los chats nuevos.`);
        }
        return;
      }

      // 6. Pensar y revisar. Si la respuesta no pasa la guardia, se pide otra una vez.
      const herramientas = crearHerramientas(d, chat);
      const pedir = async (extra?: string) => {
        const [historial, contacto, llamada] = await Promise.all([
          d.db.historial(jid, 40), d.db.contactoDe(jid), d.db.llamadaActiva(jid),
        ]);
        const notas = [nota, extra].filter(Boolean).join(' ') || undefined;
        const r = await pensar({ historial, contexto: contextoDelTurno(contacto ?? c, llamada, ahora, notas), ejecutar: herramientas.ejecutar }, d.claude);
        usd += r.usd;
        return r;
      };
      let burbujas: string[] | undefined;
      let r = await pedir();
      if (!r.rechazo) {
        let revision = revisarSalida(r.texto, INSTRUCCIONES);
        if (!revision.ok) {
          r = await pedir(notaDeReintento(revision.motivo));
          if (!r.rechazo) revision = revisarSalida(r.texto, INSTRUCCIONES);
        }
        if (revision.ok) burbujas = revision.burbujas;
      }
      // Si la persona siguió escribiendo mientras Helpy pensaba, esta respuesta ya quedó
      // vieja: no se envía y el turno siguiente contesta todo junto. Salvo que ya haya
      // hecho algo (agendar, mover, cancelar, pasar el chat): eso hay que contarlo ya.
      if (lote.length > 0 && cola.tienePendientes(jid) && !herramientas.actuo) return;

      // Ninguna respuesta pasó la revisión: frase fija (sin ofrecer otro espacio si ya tiene llamada).
      burbujas ??= [(await d.db.llamadaActiva(jid)) ? FRASE_SEGURA_AGENDADA : FRASE_SEGURA];

      if (r.rechazo) await avisar(d, `El modelo no quiso responder en el chat de ${quien(c)}; le mandé una frase segura. Échale un ojo: ${enlace(c)}`);

      // 7–9. Enviar (cada envío queda guardado en el historial).
      await enLinea(d, chat, async () => {
        for (const b of burbujas) await enviarTexto(d, chat, b);
        // «¡Listo! Quedó agendada…» solo si de verdad hay llamada (agendar pudo fallar en la misma respuesta).
        const clip = herramientas.clipPendiente;
        if (clip && (clip !== 'agendada' || (await d.db.llamadaActiva(jid)))) await enviarClip(d, chat, clip);
      });
    } catch (error) {
      // Algo falló: la persona recibe una frase amable y Abiezer toma el chat.
      console.error(`Error en el turno de ${jid}:`, error);
      await d.db.guardarContacto(jid, { estado: 'pausado', silencioHasta: null }).catch(() => {});
      await enviarTexto(d, chat, ERROR_AL_CLIENTE).catch(() => {});
      await avisar(d, `Algo falló en el chat de ${quien(c)} y pausé a Helpy ahí. Escríbele tú; si quieres que Helpy siga, manda 📲 en ese chat. ${enlace(c)}\nDetalle: ${String(error).slice(0, 200)}`);
    } finally {
      if (usd > 0) await d.db.sumarGasto(hoy(), usd).catch((err) => console.error('No se pudo anotar el gasto:', err));
    }
  }

  return { alRecibir, turno };
}
