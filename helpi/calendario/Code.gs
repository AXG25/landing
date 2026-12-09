/**
 * Calendario de Helpi — Apps Script para la cuenta de Google de Abiezer.
 *
 * Qué hace: deja que Helpi (el agente de WhatsApp de AXG25) vea qué horas están
 * ocupadas en tu calendario principal y cree, mueva o cancele las llamadas que
 * agenda. Solo obedece si el mensaje trae el SECRETO de abajo.
 *
 * Cómo instalarlo (una sola vez, unos 5 minutos):
 *   1. Entra a https://script.google.com con tu cuenta de Google y dale a
 *      «Nuevo proyecto». Ponle de nombre «Calendario de Helpi».
 *   2. Borra lo que trae el editor y pega TODO este archivo.
 *   3. Cambia PEGA_AQUI_EL_SECRETO por el secreto que te dio Claude (está en un
 *      archivo aparte; nunca lo pegues en un chat). Guarda (Ctrl + S).
 *   4. Arriba a la derecha: «Implementar» → «Nueva implementación».
 *      - Tipo: «Aplicación web».
 *      - Ejecutar como: «Yo».
 *      - Quién tiene acceso: «Cualquier usuario».
 *   5. Dale «Implementar». Google te pide permiso para usar tu calendario:
 *      «Revisar permisos» → elige tu cuenta → «Configuración avanzada» →
 *      «Ir a Calendario de Helpi» → «Permitir».
 *   6. Copia la «URL de la aplicación web» (termina en /exec) y pásasela a Claude.
 *
 * «Cualquier usuario» significa que cualquiera puede llamar a esa URL, pero sin
 * el secreto el script no hace nada. Si algún día quieres apagarlo: «Implementar»
 * → «Gestionar implementaciones» → archivar.
 */

const SECRETO = 'PEGA_AQUI_EL_SECRETO';

/** Google llama a esta función cada vez que Helpi manda una petición. */
function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    // Sin el secreto correcto (o si nunca se cambió), no se hace nada.
    if (SECRETO === 'PEGA_AQUI_EL_SECRETO' || p.secreto !== SECRETO) {
      return responder({ ok: false, error: 'no autorizado' });
    }
    const cal = CalendarApp.getDefaultCalendar();

    switch (p.accion) {
      // Todo lo que hay en el calendario entre dos fechas, también los eventos de
      // día completo, para que Helpi no ofrezca esas horas.
      case 'ocupados': {
        const eventos = cal.getEvents(new Date(p.desde), new Date(p.hasta));
        return responder({
          ok: true,
          ocupados: eventos.map(function (ev) {
            return { inicio: ev.getStartTime().toISOString(), fin: ev.getEndTime().toISOString() };
          }),
        });
      }

      // Crea la llamada. El candado evita que dos clientes tomen la misma hora a
      // la vez: dentro del candado se vuelve a mirar que el espacio esté libre.
      case 'crear': {
        const candado = LockService.getScriptLock();
        candado.waitLock(10000);
        try {
          const inicio = new Date(p.inicio);
          const fin = new Date(p.fin);
          const cruzados = cal.getEvents(inicio, fin);
          // Si Helpi reintenta (Google tardó en contestar), el evento ya existe: se devuelve ese.
          const mismo = cruzados.filter(function (ev) { return p.clave && ev.getTag('helpi') === p.clave; })[0];
          if (mismo) return responder({ ok: true, id: mismo.getId() });
          // Solo cuentan los eventos que de verdad se cruzan (uno que termina justo a la hora de inicio no estorba).
          const choca = cruzados.some(function (ev) {
            return ev.getStartTime() < fin && ev.getEndTime() > inicio;
          });
          if (choca) return responder({ ok: false, error: 'ocupado' });
          const ev = cal.createEvent(p.titulo, inicio, fin, { description: p.descripcion });
          if (p.clave) ev.setTag('helpi', p.clave); // marca invisible para reconocer el reintento
          ev.addPopupReminder(10); // aviso en tu celular 10 minutos antes
          return responder({ ok: true, id: ev.getId() });
        } finally {
          candado.releaseLock();
        }
      }

      case 'mover': {
        const ev = cal.getEventById(p.id);
        if (!ev) return responder({ ok: false, error: 'no existe el evento' });
        ev.setTime(new Date(p.inicio), new Date(p.fin));
        return responder({ ok: true });
      }

      case 'cancelar': {
        const ev = cal.getEventById(p.id);
        if (ev) ev.deleteEvent(); // si ya no existe, no hay nada que cancelar
        return responder({ ok: true });
      }

      // La hora actual del evento (por si lo moviste a mano), o null si lo borraste.
      case 'leer': {
        const ev = cal.getEventById(p.id);
        // Un evento borrado a veces todavía aparece por id: se confirma que siga en el calendario.
        const sigue = ev && cal.getEvents(ev.getStartTime(), ev.getEndTime()).some(function (otro) {
          return otro.getId() === ev.getId();
        });
        return responder({ ok: true, evento: sigue ? { inicio: ev.getStartTime().toISOString() } : null });
      }

      default:
        return responder({ ok: false, error: 'acción desconocida' });
    }
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  }
}

/** Contesta en formato JSON, que es lo que Helpi entiende. */
function responder(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}
