// monthly plans, priced in US dollars, and how many customers a month each attends (owner, 2026-12-15);
// the caps leave ~67% of the price as profit with voice notes transcribed by gpt-4o-mini-transcribe
export const PLANS = [
  { name: "Básico", usd: 35, perMonth: 450 },
  { name: "Estándar", usd: 60, perMonth: 900 },
  { name: "Pro", usd: 110, perMonth: 1800 },
  { name: "Plus", usd: 200, perMonth: 3600 },
];

// annual plan: pay 10 months up front, get 12; installation is free with it (owner, 2026-12-15)
export const ANNUAL_MONTHS = 10;

// one-time installation for every plan, waived when the customer pays 3 months up front (owner, 2026-12-15)
export const SETUP_USD = 60;

// every plan includes the same, images from customers with no cap; calls and voice notes that are not pre-recorded are not included (owner, 2026-12-15)
export const INCLUDED = ["Responde mensajes", "Escucha audios", "Recibe imágenes", "Envía imágenes", "Soporte incluido"];

export const CURRENCIES = ["COP", "USD", "EUR", "MXN", "PEN", "CLP"] as const;
export type Currency = (typeof CURRENCIES)[number];
export type Rates = Record<Currency, number>;

// shortcut: rates of 2026-12-15, used only when the daily fetch fails; refresh them if the API ever goes away
export const FALLBACK_RATES: Rates = { COP: 3494, USD: 1, EUR: 0.93, MXN: 19.86, PEN: 3.47, CLP: 1023 };

/** Units of each currency per US dollar, refreshed every 12 h (the free API updates once a day). */
export async function getRates(): Promise<Rates> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 43200 }, signal: AbortSignal.timeout(5000) });
    const { rates } = await res.json();
    // a missing or nonsense rate falls back alone, so one bad value never zeroes a price
    return Object.fromEntries(
      CURRENCIES.map((c) => [c, typeof rates?.[c] === "number" && rates[c] > 0 ? rates[c] : FALLBACK_RATES[c]]),
    ) as Rates;
  } catch {
    return FALLBACK_RATES;
  }
}

export const number = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0, useGrouping: "always" });

/** A dollar price in another currency, as the page shows it: "122.298". */
export const convert = (usd: number, currency: Currency, rates: Rates) => number.format(usd * rates[currency]);
