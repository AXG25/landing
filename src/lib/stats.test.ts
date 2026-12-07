import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStats } from "./stats.ts";

test("stats: daily totals, visitors once a day, kept across restarts", () => {
  const file = join(mkdtempSync(join(tmpdir(), "stats-")), "stats.json");
  const s = createStats(file);
  const night = new Date("2026-12-08T04:00:00Z"); // 11 p. m. on the 7th in Colombia
  s.count("visita", night, "1.1.1.1");
  s.count("visita", night, "1.1.1.1");
  s.count("visita", night, "2.2.2.2");
  s.count("whatsapp", night);
  s.count("visita", new Date("2026-12-08T06:00:00Z"), "1.1.1.1"); // 1 a. m. on the 8th
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), {
    "2026-12-07": { visita: 3, visitantes: 2, whatsapp: 1 },
    "2026-12-08": { visita: 1, visitantes: 1 },
  });
  createStats(file).count("whatsapp", night);
  assert.equal(JSON.parse(readFileSync(file, "utf8"))["2026-12-07"].whatsapp, 2);
});
