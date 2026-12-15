// Los planes mensuales de AXG25 y la cotización del plan Personalizado.
// Helpy no hace cuentas: le pide el precio a la herramienta cotizar.

export const PLANES = [
  { nombre: 'Básico', usd: 35, clientes: 450 },
  { nombre: 'Estándar', usd: 60, clientes: 900 },
  { nombre: 'Pro', usd: 110, clientes: 1800 },
  { nombre: 'Plus', usd: 200, clientes: 3600 },
] as const;

export const miles = (n: number) => n.toLocaleString('es-CO');

/**
 * Precio del plan Personalizado en USD al mes. trm = pesos por dólar.
 * El costo es la fórmula de Abiezer (servidor, IA, audios, 3 imágenes y Meta por
 * cliente); el precio deja 67 % de ganancia, como los
 * demás planes, redondeado hacia arriba de a 5 USD y nunca por debajo del Plus.
 */
export function precioPersonalizado(clientes: number, trm: number): number {
  const costo = 5 + clientes * 0.0139 + (Math.max(0, 5 * clientes - 1000) * 2.95) / trm;
  return Math.max(200, Math.ceil(costo / 0.33 / 5) * 5);
}

/** Lo que devuelve la herramienta cotizar: el plan que le sirve o el Personalizado. */
export async function cotizacion(clientesAlMes: unknown, trm: () => Promise<number>): Promise<string> {
  const n = Math.round(Number(clientesAlMes));
  if (!(n > 0)) return 'Pregúntale cuántos clientes atiende al mes.';
  const plan = PLANES.find((p) => n <= p.clientes);
  if (plan) return `Le sirve el plan ${plan.nombre}: ${plan.usd} USD al mes, hasta ${miles(plan.clientes)} clientes al mes.`;
  return `Plan Personalizado para ${miles(n)} clientes al mes: unos ${precioPersonalizado(n, await trm())} USD al mes. Es un precio aproximado: Abiezer lo confirma en la llamada.`;
}

// La TRM del día (la misma fuente que usa axg25.com), guardada 12 horas.
// Si no responde, se usa la última conocida.
let trm = { valor: 3494, hasta: 0 };
export async function trmDeHoy(fetchFn: typeof fetch = fetch): Promise<number> {
  if (Date.now() < trm.hasta) return trm.valor;
  trm.hasta = Date.now() + 12 * 3600_000;
  try {
    const j: any = await (await fetchFn('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(5000) })).json();
    if (j?.rates?.COP > 0) trm.valor = j.rates.COP;
  } catch (error) {
    console.error('No se pudo leer la TRM:', error);
  }
  return trm.valor;
}
