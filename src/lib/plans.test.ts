import assert from "node:assert/strict";
import { test } from "node:test";
import { convert, FALLBACK_RATES, getRates } from "./plans.ts";

test("plans: converts dollars with Colombian grouping and no decimals", () => {
  const rates = { ...FALLBACK_RATES, COP: 4000, EUR: 0.93 };
  assert.equal(convert(35, "COP", rates), "140.000");
  assert.equal(convert(200, "COP", rates), "800.000");
  assert.equal(convert(35, "USD", rates), "35");
  assert.equal(convert(35, "EUR", rates), "33");
});

test("plans: a bad rate or a failed fetch falls back to the stored rates", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ rates: { COP: 4100, EUR: "0.9", MXN: 0, USD: 1 } }));
  assert.deepEqual(await getRates(), { ...FALLBACK_RATES, COP: 4100 });

  t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.deepEqual(await getRates(), FALLBACK_RATES);
});
