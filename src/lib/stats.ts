// Site stats: totals per day in a JSON file, with no cookies and nothing that identifies a visitor.
// No "@/" imports: `npm test` runs this file directly with Node.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { BOGOTA } from "./demo.ts";

/** Counts events per day (Colombia time) in `file`; a visit with an IP also counts a new visitor once a day. */
export function createStats(file: string) {
  const days: Record<string, Record<string, number>> = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  // shortcut: today's visitors live in memory, so a restart (each deploy) can count someone twice that day
  let seen = { day: "", ips: new Set<string>() };

  function count(event: string, now: Date, ip?: string) {
    const day = new Date(now.getTime() + BOGOTA).toISOString().slice(0, 10);
    const d = (days[day] ??= {});
    d[event] = (d[event] ?? 0) + 1;
    if (ip) {
      if (seen.day !== day) seen = { day, ips: new Set() };
      if (!seen.ips.has(ip)) {
        seen.ips.add(ip);
        d.visitantes = (d.visitantes ?? 0) + 1;
      }
    }
    writeFileSync(`${file}.tmp`, JSON.stringify(days, null, 1));
    renameSync(`${file}.tmp`, file); // a crash mid-write never leaves a broken file
  }
  return { count, days };
}
