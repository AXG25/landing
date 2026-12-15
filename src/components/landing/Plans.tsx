"use client";

import { useState } from "react";
import Play from "./Play";
import WhatsAppIcon from "./WhatsAppIcon";
import { WORKERS } from "./workers";
import { whatsappLink } from "@/lib/whatsapp";
import { ANNUAL_MONTHS, convert, CURRENCIES, number, PLANS, SETUP_USD, type Currency, type Rates } from "@/lib/plans";

export default function Plans({ rates }: { rates: Rates }) {
  const [currency, setCurrency] = useState<Currency>("COP");
  const [annual, setAnnual] = useState(false);
  const months = annual ? ANNUAL_MONTHS : 1;

  return (
    <>
      <fieldset className="mt-8">
        <legend className="sr-only">Forma de pago</legend>
        <div className="inline-flex rounded-full border-2 border-ground-deep bg-paper p-1">
          {([["Mensual", false], ["Anual", true]] as const).map(([label, value]) => (
            <label key={label} className="cursor-pointer">
              <input type="radio" name="periodo" checked={annual === value} onChange={() => setAnnual(value)} className="peer sr-only" />
              <span className="flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold text-ink-soft transition-colors peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt">
                {label}
                {value && <span className="rounded-full bg-mint px-2 py-0.5 text-[12px] font-bold text-ink">{12 - ANNUAL_MONTHS} meses gratis</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[14px] font-semibold text-ink">Ver precios en</legend>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          {CURRENCIES.map((c) => (
            <label key={c} className="cursor-pointer">
              <input type="radio" name="moneda" value={c} checked={currency === c} onChange={() => setCurrency(c)} className="peer sr-only" />
              <span className="block rounded-full border-2 border-ground-deep px-3.5 py-2.5 text-center text-[14px] sm:inline-block sm:py-1.5 transition-colors hover:border-ink-soft peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt">
                {c}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-6 text-[15px] leading-snug text-ink-soft">
        {annual ? (
          <b className="font-semibold text-ink">Pagas {ANNUAL_MONTHS} meses y te damos 12. La instalación va gratis.</b>
        ) : (
          <>
            Instalación única de <span suppressHydrationWarning className="whitespace-nowrap font-semibold text-ink">{convert(SETUP_USD, currency, rates)} {currency}</span>
            {currency !== "USD" && ` (${SETUP_USD} USD)`}.{" "}
            <b className="font-semibold text-ink">Gratis si pagas 3 meses por adelantado.</b>
          </>
        )}
      </p>

      <Play as="ul" className="plans mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p, i) => (
          <li key={p.name} className="flex flex-col rounded-[28px] bg-paper p-6 sm:p-7" style={{ "--i": i } as React.CSSProperties}>
            <h3 className="display flex items-center gap-3 text-[1.6rem]">
              <span aria-hidden className="size-3.5 shrink-0 rounded-full border-2 border-ink" style={{ background: WORKERS[i].color }} />
              {p.name}
            </h3>
            <p className="mt-5 text-[14px] text-ink-soft">Desde</p>
            <p>
              {/* the server's and the browser's number formatting can differ by a space */}
              {/* keyed by currency and period, so each switch remounts the pair and plays .swap */}
              <span key={`${currency}${months}`} className="swap flex flex-wrap items-baseline gap-x-2">
                <span suppressHydrationWarning className="display text-[clamp(2.2rem,4vw,2.6rem)] lg:text-[clamp(1.75rem,2.75vw,2.6rem)]">{convert(p.usd * months, currency, rates)}</span>
                <span className="text-[15px] font-semibold">{currency}</span>
              </span>
            </p>
            <p className="mt-1 text-[14px] text-ink-soft">
              {annual ? "al año" : "al mes"}
              {currency !== "USD" && ` · ${number.format(p.usd * months)} USD`}
            </p>
            {annual && (
              <p className="mt-3 self-start rounded-full bg-mint px-3 py-1 text-[13px] font-bold text-ink">
                Ahorras <span suppressHydrationWarning>{convert(p.usd * (12 - ANNUAL_MONTHS), currency, rates)}</span> {currency}
              </p>
            )}
            <p className="mt-6 mb-6 border-t border-ink/15 pt-4 text-[15px] leading-snug text-ink-soft">
              <b className="font-semibold text-ink">Atiende hasta <span className="whitespace-nowrap">{number.format(p.perMonth)} clientes al mes.</span></b>
            </p>
            <a
              href={whatsappLink(`Hola, me interesa el plan ${p.name}${annual ? ` anual (desde ${number.format(p.usd * months)} USD al año)` : ` (desde ${p.usd} USD al mes)`}.`)}
              target="_blank"
              rel="noopener"
              className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] sm:self-start sm:px-4 sm:py-2 font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
            >
              <WhatsAppIcon className="size-4" />
              Quiero el {p.name}
            </a>
          </li>
        ))}
        {/* past the biggest plan the price depends on the volume, so this one has none */}
        <li className="flex flex-col gap-6 rounded-[28px] bg-paper p-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between sm:p-7 lg:col-span-4" style={{ "--i": PLANS.length } as React.CSSProperties}>
          <div>
            <h3 className="display flex items-center gap-3 text-[1.6rem]">
              <span aria-hidden className="size-3.5 shrink-0 rounded-full border-2 border-ink" style={{ background: WORKERS[PLANS.length].color }} />
              Personalizado
            </h3>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-snug text-ink-soft">
              <b className="font-semibold text-ink">Para más de {number.format(PLANS.at(-1)!.perMonth)} clientes al mes.</b> Te damos el precio según cuántos clientes atiendes, y la instalación según lo que necesites.
            </p>
          </div>
          <a
            href={whatsappLink("Hola, me interesa un plan Personalizado.")}
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] sm:px-4 sm:py-2 font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
          >
            <WhatsAppIcon className="size-4" />
            Pedir mi plan
          </a>
        </li>
      </Play>
    </>
  );
}
