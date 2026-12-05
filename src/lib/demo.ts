// Shared by the live helper demos: time helpers, request checks and limits.
// No "@/" imports: `npm test` runs these files directly with Node.

export const HOUR = 3600e3;
export const BOGOTA = -5 * HOUR; // Colombia is UTC−5 all year (no DST); shifted dates are read with getUTC*
const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "sábado 5 de diciembre", for a date already shifted to Colombia time. */
export const label = (d: Date) => `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`;

export type Turn = { role: "user" | "assistant"; content: string };

/** The visitor's history, or null if it is not one a real chat could have sent. */
export function parseHistory(body: unknown): Turn[] | null {
  // odd length: starts and ends with the visitor; 19 items = 10 visitor messages
  if (!Array.isArray(body) || body.length > 19 || body.length % 2 === 0) return null;
  const ok = body.every((t, i) => {
    const user = i % 2 === 0;
    return t?.role === (user ? "user" : "assistant") && typeof t.content === "string" && t.content.trim() !== "" && t.content.length <= (user ? 500 : 2000);
  });
  return ok ? body.map(({ role, content }) => ({ role, content })) : null;
}

/** Counts messages per IP and site-wide per Colombian day; false once either cap is hit. */
export function createLimiter(perIp: number, global: number) {
  // shortcut: counts live in memory and reset when the app restarts; move to Redis/DB if it ever runs on more than one instance
  let day = "";
  let total = 0;
  let byIp = new Map<string, number>();
  return (ip: string, now: Date) => {
    const today = new Date(now.getTime() + BOGOTA).toISOString().slice(0, 10);
    if (today !== day) [day, total, byIp] = [today, 0, new Map()];
    const n = byIp.get(ip) ?? 0;
    if (n >= perIp || total >= global) return false;
    byIp.set(ip, n + 1);
    total++;
    return true;
  };
}
