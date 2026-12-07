"use client";

import { MessageCircle, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Figure from "./Figure";
import HelperChat from "./HelperChat";
import { track } from "./Stats";
import YuliCall from "./YuliCall";
import { useHydrated, useSeen } from "./Play";
import { WORKERS } from "./workers";
import WhatsAppIcon from "./WhatsAppIcon";
import { whatsappLink } from "@/lib/whatsapp";

export default function Team() {
  const [active, setActive] = useState(0);
  const [trying, setTrying] = useState<string | null>(null); // id of the helper whose demo chat is open
  const w = WORKERS[active];
  // cobalt is too dark for ink text
  const onDark = w.id === "fernando";
  // the sample chat replays when first seen and on every tab change: messages in order, "typing" before each reply
  const [chatRef, seen] = useSeen<HTMLDivElement>();
  const armed = useHydrated();
  // mobile: our own always-visible scroll track (native overlay scrollbars hide), so it's clear more helpers sit off-screen
  const tabsRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ w: 1, x: 0 }); // thumb width and offset, as fractions of the track
  const measure = () => {
    const t = tabsRef.current;
    if (t) setBar({ w: t.clientWidth / t.scrollWidth, x: t.scrollLeft / t.scrollWidth });
  };
  useEffect(() => {
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);
  // seconds after the chat is seen that each message lands; a reply waits longer (the typing dots fill the gap)
  const times: number[] = [];
  for (const c of w.chat) {
    const prev = times.at(-1);
    times.push(prev === undefined ? (c.from === "worker" ? 0.9 : 0.2) : prev + (c.from === "worker" ? 1.3 : 0.9));
  }

  return (
    <div>
      <div ref={tabsRef} onScroll={measure} role="tablist" aria-label="Elige un helper" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 pt-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-3 sm:overflow-visible sm:px-0">
        {WORKERS.map((x, i) => (
          <button
            key={x.id}
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={i === active}
            aria-controls="worker-panel"
            onClick={() => setActive(i)}
            className="group flex min-w-24 shrink-0 flex-col items-center px-1 rounded-2xl pb-3 pt-1 transition-colors hover:bg-ground-deep sm:w-auto"
          >
            <span className="worker block w-20 sm:w-28" data-active={i === active}>
              <Figure w={x} />
            </span>
            <span className={`display mt-1 whitespace-nowrap text-center text-[1.05rem] leading-tight sm:text-[1.15rem] ${i === active ? "text-ink" : "text-ink-soft"}`}>{x.name}</span>
            <span
              aria-hidden
              className={`mt-1.5 h-1 w-6 rounded-full transition-colors ${i === active ? "bg-ink" : "bg-transparent"}`}
            />
          </button>
        ))}
      </div>
      {bar.w < 1 && (
        <div aria-hidden className="relative mt-1 h-1.5 rounded-full bg-ground-deep sm:hidden">
          <span className="absolute inset-y-0 rounded-full bg-ink-soft" style={{ left: `${bar.x * 100}%`, width: `${bar.w * 100}%` }} />
        </div>
      )}

      <div
        id="worker-panel"
        role="tabpanel"
        aria-labelledby={`tab-${w.id}`}
        className="mt-6 grid gap-8 rounded-[28px] p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14"
        style={{ background: w.color, color: onDark ? "var(--paper)" : "var(--ink)" }}
      >
        <div>
          <h3 className="display text-[clamp(2.4rem,6vw,3.8rem)]">
            {w.name}
            <span className="mt-2 block font-[family-name:var(--font-archivo)] text-[1.1rem] font-semibold tracking-normal">{w.role}</span>
          </h3>
          <p className="mt-3 max-w-[32ch] text-[1.2rem] leading-snug">{w.trait}</p>
          <ul className="mt-6 space-y-3">
            {w.does.map((d) => (
              <li key={d} className="flex gap-3 text-[16px] leading-snug">
                <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0">
                  <circle cx="10" cy="10" r="9" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.6" />
                  <path d="M6 10.5l2.6 2.6L14 7.6" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {d}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
          <a
            href={whatsappLink(`Hola, me interesa un helper como ${w.name} (${w.role.toLowerCase()}) para mi negocio.`)}
            target="_blank"
            rel="noopener"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-3 sm:gap-2.5 sm:px-5 ${onDark ? "bg-paper text-ink" : "bg-ink text-paper"} text-[14px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] sm:text-[15px]`}
          >
            <WhatsAppIcon className="size-4 sm:size-[18px]" />
            Quiero a {w.name}
          </a>
          {(w.demo || w.call) && (
            <button
              onClick={() => (setTrying(w.id), track(`probar:${w.id}`))}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 ${onDark ? "border-paper" : "border-ink"} px-3.5 py-[10px] text-[14px] font-semibold sm:gap-2.5 sm:px-5 sm:text-[15px] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]`}
            >
              {w.call ? <Phone aria-hidden className="size-4 sm:size-[18px]" /> : <MessageCircle aria-hidden className="size-4 sm:size-[18px]" />}
              {/* phones: just "Probar"/"Llamar", so it fits beside "Quiero a …" */}
              <span>
                {w.call ? "Llamar" : "Probar"}
                <span className="max-sm:sr-only"> a {w.name}</span>
              </span>
            </button>
          )}
          </div>
        </div>

        <div className="self-end text-ink">
          <div ref={chatRef} className="rounded-[22px] bg-paper p-4 shadow-[0_18px_40px_-18px_oklch(0.2_0.02_265/0.35)] sm:p-5">
            <div className="flex items-center justify-between border-b border-ground-deep pb-3">
              <p className="flex items-center gap-2 text-[14px] font-semibold">
                {w.call && <Phone aria-hidden className="size-4" />}
                {w.call ? "Llamada de ejemplo" : "Chat de ejemplo"}
              </p>
              <p className="mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">Ilustrativo</p>
            </div>
            <ul key={w.id} className="chat mt-4 space-y-3" data-armed={armed || undefined} data-play={seen || undefined}>
              {w.chat.map((c, j) => (
                <li
                  key={j}
                  className={`grid ${c.from === "worker" || w.call ? "justify-items-start" : "justify-items-end"}`}
                  style={{ "--t": `${times[j]}s` } as React.CSSProperties}
                >
                  {c.from === "worker" && (
                    <span
                      aria-hidden
                      className="typing flex gap-1 self-start rounded-[18px] rounded-bl-[6px] px-4 py-3.5 [grid-area:1/1]"
                      style={{ background: `color-mix(in oklch, ${w.color} 35%, var(--paper))` }}
                    >
                      <i /> <i /> <i />
                    </span>
                  )}
                  {/* a call reads as a transcript: both voices on the left, named, quoted, no bubble tails */}
                  <p
                    className={`bubble rounded-[18px] px-4 py-2.5 text-[15px] leading-snug [grid-area:1/1] ${w.call ? "w-full" : "max-w-[85%]"} ${
                      c.from === "worker" ? `origin-bottom-left text-ink ${w.call ? "" : "rounded-bl-[6px]"}` : `bg-ground-deep ${w.call ? "origin-bottom-left" : "origin-bottom-right rounded-br-[6px]"}`
                    }`}
                    style={c.from === "worker" ? { background: `color-mix(in oklch, ${w.color} 35%, var(--paper))` } : undefined}
                  >
                    {(c.from === "worker" || w.call) && <span className="mb-0.5 block text-[12px] font-bold">{c.from === "worker" ? w.name : "Cliente"}</span>}
                    {w.call ? `“${c.text}”` : c.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {/* one chat per helper, kept mounted so each conversation survives closing it */}
      {WORKERS.map((x) => x.call && <YuliCall key={x.id} w={x} open={trying === x.id} onOpenChange={(o) => setTrying(o ? x.id : null)} />)}
      {WORKERS.map((x) => x.demo && <HelperChat key={x.id} w={{ ...x, demo: x.demo }} open={trying === x.id} onOpenChange={(o) => setTrying(o ? x.id : null)} />)}
    </div>
  );
}
