// La agenda de Abiezer: qué espacios puede ofrecer Helpi y cuáles acepta.
//
// Todo aquí es cálculo puro (no habla con Google ni con nadie): recibe la hora
// actual y la lista de momentos ocupados, y devuelve espacios. Así se puede
// probar con horas fijas.
//
// Las reglas (horario, duración, anticipación) están en config.ts → REGLAS.

import { REGLAS } from './config.ts';
import type { Intervalo } from './tipos.ts';

const MIN = 60_000;
const DIA = 24 * 60 * MIN;
const DESFASE = REGLAS.offsetMin * MIN; // Colombia = UTC−5 → −5 horas

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Truco para trabajar en hora de Colombia sin librerías: se corre la fecha
// 5 horas y se leen sus campos "UTC", que entonces son los de Colombia.
const local = (fecha: Date) => new Date(fecha.getTime() + DESFASE);

/** El instante en que empieza, en hora de Colombia, el minuto `min` del día que contiene `diaUtc`. */
const enHoraLocal = (diaUtc: number, min: number) => new Date(diaUtc + min * MIN - DESFASE);

/** ¿El espacio [inicio, inicio + 30 min) choca con algo ocupado? */
function choca(inicio: Date, ocupados: Intervalo[]): boolean {
  const fin = inicio.getTime() + REGLAS.duracionMin * MIN;
  return ocupados.some((o) => inicio.getTime() < o.fin.getTime() && o.inicio.getTime() < fin);
}

/** ¿Respeta la anticipación mínima (3 h) y el máximo de días hacia adelante (14)? */
function aTiempo(inicio: Date, ahora: Date): boolean {
  const t = inicio.getTime();
  return t >= ahora.getTime() + REGLAS.anticipacionH * 60 * MIN && t <= ahora.getTime() + REGLAS.maxDias * DIA;
}

/** Todos los espacios libres de un día, separados por franja (mañana, tarde). */
function espaciosDelDia(diaUtc: number, ahora: Date, ocupados: Intervalo[]): Date[][] {
  const diaSemana = new Date(diaUtc).getUTCDay();
  if (!(REGLAS.dias as readonly number[]).includes(diaSemana)) return REGLAS.franjas.map(() => []);
  return REGLAS.franjas.map(([desde, hasta]) => {
    const libres: Date[] = [];
    // Un espacio cada 30 min, y el último tiene que terminar antes del cierre de la franja.
    for (let min = desde * 60; min + REGLAS.duracionMin <= hasta * 60; min += 30) {
      const inicio = enHoraLocal(diaUtc, min);
      if (aTiempo(inicio, ahora) && !choca(inicio, ocupados)) libres.push(inicio);
    }
    return libres;
  });
}

/**
 * Espacios libres para ofrecer.
 * - Sin `dia`: recorre los días desde hoy y toma el primer espacio de la mañana
 *   y el primero de la tarde de cada día, hasta juntar 6 (para no abrumar).
 * - Con `dia` ('2026-12-11'): todos los espacios libres de ese día.
 */
export function espaciosLibres(ahora: Date, ocupados: Intervalo[], dia?: string): Date[] {
  if (dia) {
    const diaUtc = Date.parse(`${dia}T00:00:00Z`);
    if (Number.isNaN(diaUtc)) return [];
    return espaciosDelDia(diaUtc, ahora, ocupados).flat();
  }
  const l = local(ahora);
  const hoyUtc = Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate());
  const elegidos: Date[] = [];
  for (let i = 0; i <= REGLAS.maxDias && elegidos.length < 6; i++) {
    for (const franja of espaciosDelDia(hoyUtc + i * DIA, ahora, ocupados))
      if (franja[0] && elegidos.length < 6) elegidos.push(franja[0]);
  }
  return elegidos;
}

// Fecha y hora con zona horaria explícita: 2026-12-11T15:00:00-05:00 o …Z.
const ISO_CON_ZONA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/**
 * Revisa que el espacio que eligió el modelo cumpla todas las reglas, antes de
 * crear el evento. Si no, `motivo` explica en español qué está mal, para que el
 * modelo lo corrija o le ofrezca otra hora al cliente.
 */
export function validarEspacio(
  inicioIso: string, ahora: Date, ocupados: Intervalo[],
): { ok: true; inicio: Date } | { ok: false; motivo: string } {
  if (!ISO_CON_ZONA.test(inicioIso.trim()))
    return { ok: false, motivo: 'Formato inválido: usa fecha y hora con zona horaria, por ejemplo 2026-12-11T15:00:00-05:00.' };
  const inicio = new Date(inicioIso.trim());
  if (Number.isNaN(inicio.getTime())) return { ok: false, motivo: 'Esa fecha no existe.' };

  const l = local(inicio);
  const min = l.getUTCHours() * 60 + l.getUTCMinutes();
  if (l.getUTCMinutes() % 30 !== 0 || l.getUTCSeconds() !== 0)
    return { ok: false, motivo: 'Las llamadas empiezan en punto o y media (por ejemplo 3:00 o 3:30).' };
  if (!(REGLAS.dias as readonly number[]).includes(l.getUTCDay()))
    return { ok: false, motivo: 'Abiezer atiende llamadas de lunes a viernes.' };
  const enFranja = REGLAS.franjas.some(([desde, hasta]) => min >= desde * 60 && min + REGLAS.duracionMin <= hasta * 60);
  if (!enFranja)
    return { ok: false, motivo: 'Fuera del horario: las llamadas son de 9:00 a 12:00 y de 2:00 a 6:00 p. m. (hora de Colombia).' };
  if (inicio.getTime() < ahora.getTime() + REGLAS.anticipacionH * 60 * MIN)
    return { ok: false, motivo: `Hay que agendar con al menos ${REGLAS.anticipacionH} horas de anticipación.` };
  if (inicio.getTime() > ahora.getTime() + REGLAS.maxDias * DIA)
    return { ok: false, motivo: `Solo se agenda hasta ${REGLAS.maxDias} días hacia adelante.` };
  if (choca(inicio, ocupados))
    return { ok: false, motivo: 'Ese espacio ya está ocupado. Consulta los espacios libres y ofrece otro.' };
  return { ok: true, inicio };
}

/** '2026-12-11T15:00:00-05:00': la hora de Colombia, en el formato que usan las herramientas. */
export function isoColombia(fecha: Date): string {
  const l = local(fecha);
  const dos = (n: number) => String(n).padStart(2, '0');
  const signo = REGLAS.offsetMin < 0 ? '-' : '+';
  const zona = `${signo}${dos(Math.abs(REGLAS.offsetMin) / 60)}:${dos(Math.abs(REGLAS.offsetMin) % 60)}`;
  return `${l.getUTCFullYear()}-${dos(l.getUTCMonth() + 1)}-${dos(l.getUTCDate())}T${dos(l.getUTCHours())}:${dos(l.getUTCMinutes())}:00${zona}`;
}

/** '3:00 p. m.' (hora de Colombia). */
export function formatearHora(fecha: Date): string {
  const l = local(fecha);
  const h = l.getUTCHours();
  const mm = String(l.getUTCMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${mm} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

/** 'viernes 11 de diciembre, 3:00 p. m.' (hora de Colombia). */
export function formatear(fecha: Date): string {
  const l = local(fecha);
  return `${DIAS[l.getUTCDay()]} ${l.getUTCDate()} de ${MESES[l.getUTCMonth()]}, ${formatearHora(fecha)}`;
}
