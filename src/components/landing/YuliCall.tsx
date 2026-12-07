"use client";

import { useEffect, useRef, useState } from "react";
import { Phone, PhoneOff } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Figure from "./Figure";
import { DemoEnd } from "./HelperChat";
import type { Worker } from "./workers";
import { YULI_CALL, YULI_PLACE } from "@/lib/yuli";

type Line = { who: "yuli" | "tu" | "info"; text: string };
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Yuli's test call: rings, then plays her recorded answers to the lines the visitor picks. */
export default function YuliCall({ w, open, onOpenChange }: { w: Worker; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [phase, setPhase] = useState<"idle" | "ringing" | "live" | "ended">("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [node, setNode] = useState("inicio");
  const [speaking, setSpeaking] = useState(false);
  const [secs, setSecs] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const call = useRef(0); // bumps on every clip and on hang up, so a stale "clip ended" is ignored
  const bottom = useRef<HTMLDivElement>(null);
  const tint = `color-mix(in oklch, ${w.color} 45%, var(--paper))`;
  const options = phase === "live" && !speaking ? (YULI_CALL[node].options ?? []) : [];

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [lines, speaking, phase]);

  useEffect(() => {
    if (phase !== "live") return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  function play(src: string, fallbackMs: number, done: () => void) {
    const token = ++call.current;
    const finish = () => token === call.current && done();
    const a = audio.current!;
    a.onended = finish;
    a.src = src;
    // no sound (missing file, blocked): carry on at speaking pace with the subtitles
    a.play().catch(() => setTimeout(finish, fallbackMs));
  }

  function say(id: string) {
    const n = YULI_CALL[id];
    setNode(id);
    setLines((l) => [...l, { who: "yuli", text: n.say }]);
    setSpeaking(true);
    play(`/audio/yuli/${id}.mp3`, Math.max(1500, n.say.length * 60), () => {
      setSpeaking(false);
      if (!n.end) return;
      if (n.end === "transfer") setLines((l) => [...l, { who: "info", text: "Transfiriendo a la doctora Carolina…" }]);
      const token = call.current;
      setTimeout(() => token === call.current && setPhase("ended"), 1500);
    });
  }

  function dial() {
    // created and first played inside the tap, so phones allow the clips that follow
    audio.current ??= new Audio();
    setLines([]);
    setSecs(0);
    setPhase("ringing");
    play("/audio/yuli/timbre.mp3", 3000, () => {
      setPhase("live");
      say("inicio");
    });
  }

  function answer(label: string, next: string) {
    setLines((l) => [...l, { who: "tu", text: label }]);
    say(next);
  }

  function hangUp() {
    call.current++;
    audio.current?.pause();
    setSpeaking(false);
    setPhase((p) => (p === "idle" ? p : "ended"));
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (!o) hangUp();
        onOpenChange(o);
      }}
    >
      <SheetContent side="right" className="w-full gap-0 bg-ground p-0 text-ink sm:max-w-md">
        <div className="flex items-center gap-3 border-b border-ground-deep px-4 py-3 pr-12">
          <span className="block w-12 shrink-0">
            <Figure w={w} />
          </span>
          <div className="min-w-0">
            <SheetTitle className="display text-[1.3rem] leading-tight">{w.name}</SheetTitle>
            <SheetDescription className="text-[13px] text-ink-soft">
              {w.role} · {YULI_PLACE}
            </SheetDescription>
          </div>
          <span className="mono ml-auto rounded-full border border-ink/20 px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-ink-soft">
            {phase === "live" ? clock(secs) : "Demo"}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          {phase === "idle" ? (
            <div className="flex flex-col items-center pt-6 text-center">
              <span className="block w-28">
                <Figure w={w} />
              </span>
              <p className="display mt-4 text-[1.6rem] leading-tight">Llamada de prueba</p>
              <p className="mt-2 max-w-[30ch] text-[15px] leading-snug text-ink-soft">
                Llama a la veterinaria y escucha cómo te atiende {w.name}. Sube el volumen 🔊
              </p>
              <button
                onClick={dial}
                className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[oklch(0.62_0.17_150)] px-7 py-3.5 text-[16px] font-bold text-paper transition-transform active:scale-[0.97]"
              >
                <Phone aria-hidden className="size-5" />
                Llamar
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center pb-4 text-center">
                <span className="relative block w-20">
                  {speaking && <span aria-hidden className="absolute inset-1 rounded-full motion-safe:animate-ping" style={{ background: tint }} />}
                  <span className="relative block">
                    <Figure w={w} />
                  </span>
                </span>
                <p className="mt-2 text-[14px] font-semibold" aria-live="polite">
                  {phase === "ringing" ? "Llamando…" : phase === "live" ? (speaking ? `${w.name} está hablando` : "Te escucha") : "Llamada terminada"}
                </p>
              </div>
              <ul className="space-y-3">
                {lines.map((l, i) =>
                  l.who === "info" ? (
                    <li key={i} className="text-center text-[13px] italic text-ink-soft">
                      {l.text}
                    </li>
                  ) : (
                    <li key={i} className={`flex ${l.who === "tu" ? "justify-end" : "justify-start"}`}>
                      <p
                        className={`max-w-[85%] rounded-[18px] px-4 py-2.5 text-[15px] leading-snug ${l.who === "tu" ? "rounded-br-[6px] bg-ground-deep" : "rounded-bl-[6px]"}`}
                        style={l.who === "yuli" ? { background: tint } : undefined}
                      >
                        <span className="mb-0.5 block text-[12px] font-bold">{l.who === "yuli" ? w.name : "Tú"}</span>
                        {l.text}
                      </p>
                    </li>
                  ),
                )}
              </ul>
              {phase === "ended" && (
                <>
                  <DemoEnd name={w.name} />
                  <button onClick={dial} className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-[15px] font-semibold active:scale-[0.97]">
                    <Phone aria-hidden className="size-4" />
                    Volver a llamar
                  </button>
                </>
              )}
            </>
          )}
          <div ref={bottom} />
        </div>

        <div className="border-t border-ground-deep px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {options.length > 0 && (
            <div className="mb-3 space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-soft">Tú dices</p>
              {options.map((o) => (
                <button
                  key={o.next + o.label}
                  onClick={() => answer(o.label, o.next)}
                  className="block w-full rounded-[14px] border border-ink/20 bg-paper px-4 py-3 text-left text-[15px] transition-colors hover:border-ink/50 active:scale-[0.99]"
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
          {(phase === "ringing" || phase === "live") && (
            <button
              onClick={hangUp}
              className="mx-auto mb-2 flex items-center gap-2 rounded-full bg-tomato-deep px-6 py-3 text-[15px] font-bold text-paper active:scale-[0.97]"
            >
              <PhoneOff aria-hidden className="size-5" />
              Colgar
            </button>
          )}
          <p className="text-center text-[12px] text-ink-soft">Negocio de ejemplo. La voz de {w.name} es generada con inteligencia artificial.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
