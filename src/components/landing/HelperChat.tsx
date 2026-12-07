"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUp, Mic } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Figure from "./Figure";
import VoiceNote from "./VoiceNote";
import WhatsAppIcon from "./WhatsAppIcon";
import type { Worker } from "./workers";
import type { Turn } from "@/lib/demo";
import { whatsappLink } from "@/lib/whatsapp";

const MAX = 10; // visitor messages; the server enforces the same cap

/** Live demo chat with a helper that has `demo` set. */
export default function HelperChat({ w, open, onOpenChange }: { w: Worker & { demo: NonNullable<Worker["demo"]> }; open: boolean; onOpenChange: (open: boolean) => void }) {
  const tint = `color-mix(in oklch, ${w.color} 35%, var(--paper))`;
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [end, setEnd] = useState<"limit" | "down" | null>(null);
  const [recording, setRecording] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, recording, end]);

  async function send(text: string) {
    text = text.trim();
    if (!text || busy || end) return;
    const history: Turn[] = [...turns, { role: "user", content: text }];
    setTurns(history);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch(`/api/demo/${w.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (res.status === 429) return setEnd("limit");
      if (!res.ok || !res.body) throw new Error(`demo ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setTurns([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("demo empty");
      if (w.demo.note && reply.includes("[[nota]]")) {
        // as on WhatsApp: they read the message while the helper records, then the note arrives
        setRecording(true);
        await new Promise((r) => setTimeout(r, 4000));
        setRecording(false);
      }
      if (history.filter((t) => t.role === "user").length >= MAX) setEnd("limit");
    } catch {
      setEnd("down");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 bg-ground p-0 text-ink sm:max-w-md">
        <div className="flex items-center gap-3 border-b border-ground-deep px-4 py-3 pr-12">
          <span className="block w-12 shrink-0">
            <Figure w={w} />
          </span>
          <div className="min-w-0">
            <SheetTitle className="display text-[1.3rem] leading-tight">{w.name}</SheetTitle>
            <SheetDescription className="text-[13px] text-ink-soft">
              {w.role} · {w.demo.place}
            </SheetDescription>
          </div>
          <span className="mono ml-auto rounded-full border border-ink/20 px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-ink-soft">Demo</span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <ul role="log" className="space-y-3">
            {[{ role: "assistant", content: w.demo.greeting } as Turn, ...turns].map((t, i) => {
              // "[[nota]]" asks for the voice note; cut at "[[" so a half-streamed marker never shows
              const text = t.content.split("[[")[0].trimEnd();
              return (
                <Fragment key={i}>
                  {text && (
                    <li className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
                      <p
                        className={`max-w-[85%] whitespace-pre-line rounded-[18px] px-4 py-2.5 text-[15px] leading-snug ${t.role === "user" ? "rounded-br-[6px] bg-ground-deep" : "rounded-bl-[6px]"}`}
                        style={t.role === "user" ? undefined : { background: tint }}
                      >
                        {text}
                      </p>
                    </li>
                  )}
                  {t.role === "assistant" && w.demo.note && t.content.includes("[[nota]]") && !(busy && i === turns.length) && (
                    <li className="flex justify-start">
                      <VoiceNote src={`/audio/notas/${w.id}.mp3`} text={w.demo.note} tint={tint} />
                    </li>
                  )}
                </Fragment>
              );
            })}
            {busy && turns.at(-1)?.role === "user" && (
              <li aria-label={`${w.name} está escribiendo`} className="typing flex w-fit gap-1 rounded-[18px] rounded-bl-[6px] px-4 py-3.5" style={{ background: tint }}>
                <i /> <i /> <i />
              </li>
            )}
            {recording && (
              <li className="flex w-fit items-center gap-2 rounded-[18px] rounded-bl-[6px] px-4 py-2.5 text-[14px] text-ink-soft" style={{ background: tint }}>
                <Mic aria-hidden className="size-4 text-tomato-deep motion-safe:animate-pulse" />
                {w.name} está grabando un audio…
              </li>
            )}
          </ul>

          {turns.length === 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {w.demo.suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-ink/20 bg-paper px-3.5 py-2 text-[14px] transition-colors hover:border-ink/50 active:scale-[0.97]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {end && <DemoEnd name={w.name} down={end === "down"} />}
          <div ref={bottom} />
        </div>

        <div className="border-t border-ground-deep px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {!end && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                enterKeyHint="send"
                aria-label="Escribe tu mensaje"
                placeholder={`Escríbele a ${w.name}…`}
                className="min-w-0 flex-1 rounded-full border border-ink/20 bg-paper px-4 py-3 text-[16px] outline-none focus-visible:border-ink"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Enviar"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-[opacity,scale] active:scale-[0.94] disabled:opacity-40"
              >
                <ArrowUp className="size-5" />
              </button>
            </form>
          )}
          <p className="mt-2 text-center text-[12px] text-ink-soft">Negocio de ejemplo: nada de lo que pidas o agendes es real. No compartas datos personales.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** The card a demo ends with: invite to build one like it. */
export function DemoEnd({ name, down }: { name: string; down?: boolean }) {
  return (
    <div className="mt-6 rounded-[22px] bg-ink p-5 text-paper">
      <p className="display text-[1.4rem] leading-tight">{down ? `${name} no está disponible ahora mismo.` : `¿Te gustó cómo te atendió ${name}?`}</p>
      <p className="mt-2 text-[15px] leading-snug text-paper/80">Agenda una llamada con nosotros y construimos tu {name} a la medida de tu negocio.</p>
      <a
        href={whatsappLink(`Hola, probé a ${name} en la web y quiero un helper así para mi negocio.`)}
        target="_blank"
        rel="noopener"
        className="mt-4 inline-flex items-center gap-2.5 rounded-full bg-tomato-deep px-5 py-3 text-[15px] font-bold transition-transform active:scale-[0.97]"
      >
        <WhatsAppIcon className="size-[18px]" />
        Agendar mi llamada
      </a>
    </div>
  );
}
