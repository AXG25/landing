"use client";

import { useEffect, useState } from "react";

type Line = { k: string; v: string; total?: boolean };
type Scenario = {
  tab: string;
  business: string;
  doc: string;
  time: string;
  chat: { who: "Cliente" | "Agente"; text: string }[];
  lines: Line[];
  status: string;
};

// Synthetic examples: fictional businesses, labelled "Ejemplo" on the ticket.
const SCENARIOS: Scenario[] = [
  {
    tab: "Restaurante",
    business: "La Fonda de Tere",
    doc: "PEDIDO #048",
    time: "12:47",
    chat: [
      { who: "Cliente", text: "¿Me mandan 2 bandejas paisas a la 43 con 10?" },
      { who: "Agente", text: "¡Claro! ¿Con jugo o gaseosa? Llega en unos 35 min." },
      { who: "Cliente", text: "Jugo de mora, porfa." },
    ],
    lines: [
      { k: "2 × Bandeja paisa", v: "64.000" },
      { k: "2 × Jugo de mora", v: "12.000" },
      { k: "Domicilio", v: "5.000" },
      { k: "TOTAL", v: "$81.000", total: true },
    ],
    status: "Confirmado · enviado a cocina",
  },
  {
    tab: "Barbería",
    business: "Barbería El Parche",
    doc: "CITA #112",
    time: "10:05",
    chat: [
      { who: "Cliente", text: "¿Tienen turno hoy en la tarde para corte y barba?" },
      { who: "Agente", text: "Hoy a las 4:00 pm con Andrés. ¿Te la separo?" },
      { who: "Cliente", text: "Dale, a esa hora." },
    ],
    lines: [
      { k: "Servicio", v: "Corte + barba" },
      { k: "Barbero", v: "Andrés" },
      { k: "Hora", v: "Hoy 4:00 pm" },
      { k: "RECORDATORIO", v: "3:00 pm", total: true },
    ],
    status: "Agendada · recordatorio programado",
  },
  {
    tab: "Tattoo",
    business: "Estudio Tinta Negra",
    doc: "CONSULTA #031",
    time: "21:18",
    chat: [
      { who: "Cliente", text: "¿Cuánto vale línea fina en el antebrazo, unos 12 cm?" },
      { who: "Agente", text: "Sesión de unas 3 h. ¿Me mandas tu referencia?" },
      { who: "Cliente", text: "Ya te la envío por aquí." },
    ],
    lines: [
      { k: "Zona", v: "Antebrazo" },
      { k: "Estilo", v: "Línea fina · 12 cm" },
      { k: "Sesión", v: "Aprox. 3 h" },
      { k: "CUIDADOS", v: "Enviados", total: true },
    ],
    status: "Cotizando · pasa a valoración",
  },
];

// header, 3 chat lines, 4 item lines, status
const STEPS = 9;
const STEP_MS = 340;
const HOLD_MS = 3800;
const TEAR_MS = 450;

export default function TicketPrinter() {
  const [active, setActive] = useState(0);
  const [printed, setPrinted] = useState(0);
  const [tearing, setTearing] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced) {
      setPrinted(STEPS);
      setTearing(false);
      return;
    }
    if (tearing) {
      const t = setTimeout(() => {
        setTearing(false);
        setPrinted(0);
        setActive((a) => (a + 1) % SCENARIOS.length);
      }, TEAR_MS);
      return () => clearTimeout(t);
    }
    if (printed < STEPS) {
      const t = setTimeout(() => setPrinted((p) => p + 1), printed === 0 ? 500 : STEP_MS);
      return () => clearTimeout(t);
    }
    if (paused) return;
    const t = setTimeout(() => setTearing(true), HOLD_MS);
    return () => clearTimeout(t);
  }, [printed, tearing, reduced, paused]);

  const choose = (i: number) => {
    setTearing(false);
    setActive(i);
    setPrinted(reduced ? STEPS : 0);
    setPaused(true);
  };

  const printing = !reduced && printed < STEPS && !tearing;

  return (
    <div className="w-full max-w-[25rem] mx-auto lg:mx-0 lg:ml-auto">
      {/* printer head */}
      <div className="relative z-10 rail-bar rounded-[10px] px-4 pt-3 pb-4">
        <div className="flex items-center justify-between">
          <span className="mono text-[10px] uppercase tracking-[0.14em] text-[oklch(0.86_0.005_240)]">
            Agente AXG25 · WhatsApp
          </span>
          <span className="flex items-center gap-2">
            <span className="mono text-[10px] uppercase tracking-[0.14em] text-[oklch(0.86_0.005_240)]">
              {printing ? "Imprimiendo" : "En línea"}
            </span>
            <span
              aria-hidden
              className={`size-2.5 rounded-full bg-signal shadow-[0_0_0_2px_oklch(0.3_0.01_240)] ${printing ? "lamp-on" : ""}`}
            />
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-[oklch(0.16_0.005_240)] shadow-[inset_0_2px_2px_oklch(0_0_0/0.6)]" />
      </div>

      {/* paper feed: every scenario sits in one grid cell so the height never jumps */}
      <div className="ticket-wrap -mt-2 mx-3 grid">
        {SCENARIOS.map((s, i) => {
          const on = i === active;
          const shown = on ? printed : 0;
          const pct = (shown / STEPS) * 100;
          return (
            <div
              key={s.tab}
              aria-hidden={!on}
              className="ticket [grid-area:1/1] px-5 pt-6 pb-8"
              style={{
                visibility: on ? "visible" : "hidden",
                clipPath: reduced ? "none" : `inset(0 0 ${100 - pct}% 0)`,
                transform: on && tearing ? "translateY(18px) rotate(-1.5deg)" : "none",
                opacity: on && tearing ? 0 : 1,
                transition: `clip-path ${STEP_MS}ms steps(6, end), transform ${TEAR_MS}ms var(--ease-out), opacity ${TEAR_MS}ms ease-out`,
              }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="display text-[1.35rem] uppercase">{s.business}</p>
                <span className="mono text-[10px] shrink-0 rounded-[3px] border border-[var(--paper-ink)] px-1.5 py-0.5 uppercase">
                  Ejemplo
                </span>
              </div>
              <p className="mono mt-1 text-[11px] text-[var(--paper-faint)]">
                {s.doc} · {s.time} · vía WhatsApp
              </p>

              <div className="dotted-rule my-4" />

              <ul className="space-y-2.5">
                {s.chat.map((c, j) => (
                  <li key={j} className="grid grid-cols-[4.2rem_1fr] gap-2 text-[13px] leading-snug">
                    <span
                      className={`mono text-[10px] uppercase pt-0.5 ${c.who === "Agente" ? "text-signal-deep font-bold" : "text-[var(--paper-faint)]"}`}
                    >
                      {c.who}
                    </span>
                    <span>{c.text}</span>
                  </li>
                ))}
              </ul>

              <div className="dotted-rule my-4" />

              <dl className="mono space-y-1.5 text-[12px]">
                {s.lines.map((l) => (
                  <div
                    key={l.k}
                    className={`flex justify-between gap-4 ${l.total ? "mt-2.5 border-t-2 border-[var(--paper-ink)] pt-2 font-bold" : ""}`}
                  >
                    <dt>{l.k}</dt>
                    <dd className="text-right">{l.v}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.04em] text-signal-deep">
                <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                </svg>
                {s.status}
              </p>
            </div>
          );
        })}
      </div>

      <div role="tablist" aria-label="Ver un ejemplo por tipo de negocio" className="mt-6 flex justify-center lg:justify-end gap-2">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.tab}
            role="tab"
            aria-selected={i === active}
            onClick={() => choose(i)}
            className={`mono rounded-[4px] border px-3 py-2 text-[11px] uppercase tracking-[0.08em] transition-colors duration-200 ${
              i === active
                ? "border-ink bg-ink text-paper"
                : "border-[oklch(0.19_0.006_240/0.35)] text-ink hover:border-ink hover:bg-[oklch(0.19_0.006_240/0.06)]"
            }`}
          >
            {s.tab}
          </button>
        ))}
      </div>
    </div>
  );
}
