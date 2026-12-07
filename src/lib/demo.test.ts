import { test } from "node:test";
import assert from "node:assert/strict";
import { createLimiter, parseHistory } from "./demo.ts";
import { fernandoContext } from "./fernando.ts";
import { jairoContext } from "./jairo.ts";
import { jhonContext } from "./jhon.ts";
import { agenda } from "./mafe.ts";
import { manuelaContext } from "./manuela.ts";
import { YULI_CALL } from "./yuli.ts";

const turns = (n: number) => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));

test("parseHistory accepts valid histories", () => {
  assert.deepEqual(parseHistory([{ role: "user", content: "hola" }]), [{ role: "user", content: "hola" }]);
  assert.equal(parseHistory(turns(19))?.length, 19);
});

test("parseHistory rejects forged or oversized histories", () => {
  const bad: unknown[] = [
    "hola",
    [],
    [{ role: "assistant", content: "hola" }],
    [{ role: "user", content: "a" }, { role: "user", content: "b" }],
    turns(2),
    [{ role: "user", content: "x".repeat(501) }],
    turns(21),
    [{ role: "user", content: 5 }],
    [{ role: "user", content: "" }],
    [{ role: "system", content: "hola" }],
  ];
  for (const b of bad) assert.equal(parseHistory(b), null, JSON.stringify(b).slice(0, 60));
});

test("agenda: Sunday is closed", () => {
  const a = agenda(new Date("2026-12-06T15:00:00Z")); // Sunday 10:00 in Bogotá
  assert.match(a, /domingo[^\n]*cerrado/i);
});

test("agenda: no past slots today, Saturday ends before 14:00", () => {
  const a = agenda(new Date("2026-12-07T22:30:00Z")); // Monday 17:30 in Bogotá
  const monday = a.split("\n").find((l) => l.startsWith("lunes 7"));
  assert.ok(monday, a);
  assert.match(monday!, /sin horarios/i);
  const saturday = a.split("\n").find((l) => l.startsWith("sábado"));
  assert.ok(saturday, a);
  assert.doesNotMatch(saturday!, /\b(1[4-9]|2\d):00/);
  assert.match(saturday!, /\d:00/);
});

test("createLimiter caps per IP, globally, and resets each day", () => {
  const take = createLimiter(2, 3);
  const now = new Date("2026-12-07T15:00:00Z");
  assert.deepEqual([take("a", now), take("a", now), take("a", now)], [true, true, false]);
  assert.deepEqual([take("b", now), take("b", now)], [true, false]);
  assert.equal(take("a", new Date(now.getTime() + 24 * 3600e3)), true);
});

test("jhonContext: open, closed, last order and Tuesday promo", () => {
  const at = (iso: string) => jhonContext(new Date(iso));
  assert.match(at("2026-12-05T20:00:00Z"), /recibiendo pedidos/); // Saturday 3:00 p. m.
  assert.match(at("2026-12-05T20:00:00Z"), /no aplica el 2x1/);
  assert.match(at("2026-12-06T03:45:00Z"), /cerrados: abrimos mañana/); // Saturday 10:45 p. m.
  assert.match(at("2026-12-06T03:30:00Z"), /recibiendo pedidos/); // 10:30 p. m., last order
  assert.match(at("2026-12-08T14:00:00Z"), /cerrados: abrimos hoy/); // Tuesday 9:00 a. m.
  assert.match(at("2026-12-08T14:00:00Z"), /aplica el 2x1 en pizzas medianas/);
});

test("fernandoContext: open hours, after closing, Saturday night and Sunday", () => {
  const at = (iso: string) => fernandoContext(new Date(iso));
  assert.match(at("2026-12-05T20:00:00Z"), /abierto/); // Saturday 3:00 p. m.
  assert.match(at("2026-12-05T00:30:00Z"), /cerrado: abre mañana/); // Friday 7:30 p. m.
  assert.match(at("2026-12-06T01:00:00Z"), /cerrado: abre el lunes/); // Saturday 8:00 p. m.
  assert.match(at("2026-12-06T15:00:00Z"), /cerrado: abre mañana lunes/); // Sunday 10:00 a. m.
  assert.match(at("2026-12-07T13:00:00Z"), /cerrado: abre hoy/); // Monday 8:00 a. m.
});

test("Yuli's call: every answer leads somewhere, every clip is reachable, every path ends", () => {
  const seen = new Set(["inicio"]);
  for (const id of seen) {
    const node = YULI_CALL[id];
    assert.ok(node, `missing node ${id}`);
    assert.ok(node.end ? !node.options : node.options?.length, `${id} must either end or offer answers`);
    for (const o of node.options ?? []) seen.add(o.next);
  }
  assert.deepEqual([...seen].sort(), Object.keys(YULI_CALL).sort());
});

test("manuelaContext: same-day dispatch before 2:00 p. m., Monday after Saturday noon", () => {
  const at = (iso: string) => manuelaContext(new Date(iso));
  assert.match(at("2026-12-07T15:00:00Z"), /sale hoy/); // Monday 10:00 a. m.
  assert.match(at("2026-12-07T20:00:00Z"), /sale mañana/); // Monday 3:00 p. m.
  assert.match(at("2026-12-05T20:00:00Z"), /sale el lunes/); // Saturday 3:00 p. m.
  assert.match(at("2026-12-06T15:00:00Z"), /sale el lunes/); // Sunday
});

test("jairoContext: how long stock lasts and the suggested order, worked out in code", () => {
  const c = jairoContext(new Date("2026-12-07T16:00:00Z")); // Monday 11:00 a. m.
  const line = (name: string) => c.split("\n").find((l) => l.startsWith(`- ${name}:`)) ?? "";
  assert.match(line("Arroz 1 kg"), /6 bolsas.*alcanza hasta el miércoles 9 de diciembre.*POR ACABARSE/); // 2 a day: Mon, Tue, Wed
  assert.match(line("Panela"), /se acaba hoy.*POR ACABARSE/);
  assert.match(line("Café 500 g"), /más de una semana/);
  assert.doesNotMatch(line("Aceite 1 L"), /POR ACABARSE/);
  assert.match(line("Abarrotes Central"), /Arroz 1 kg x 25 bolsas \(\$95\.000\), Panela x 36 panelas \(\$82\.800\)\. Total \$177\.800/);
  assert.match(line("Lácteos La Vaquita"), /Leche 1 L x 24 bolsas.*Huevos x 10 cubetas de 30.*Total \$236\.400/);
  assert.match(line("Bebidas del Norte"), /Cerveza en lata x 72 latas \(\$187\.200\)/);
  assert.match(c, /Total de todos los pedidos: \$601\.400\./);
});
