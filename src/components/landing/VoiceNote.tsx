"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// a still waveform, like WhatsApp's; it fills in as the note plays
const BARS = [3, 5, 8, 6, 9, 12, 7, 10, 14, 9, 6, 11, 8, 13, 10, 7, 12, 9, 5, 8, 11, 7, 4, 6, 9, 5, 3];
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** A WhatsApp-style voice note with its transcript underneath. */
export default function VoiceNote({ src, text, tint }: { src: string; text: string; tint: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);

  return (
    <div className="w-[85%] max-w-[300px] rounded-[18px] rounded-bl-[6px] px-3 py-2.5" style={{ background: tint }}>
      <div className="flex items-center gap-3">
        <button
          onClick={() => (audio.current!.paused ? audio.current!.play() : audio.current!.pause())}
          aria-label={playing ? "Pausar nota de voz" : "Escuchar nota de voz"}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-transform active:scale-95"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
        </button>
        <span aria-hidden className="flex h-8 flex-1 items-center justify-between">
          {BARS.map((h, i) => (
            <i
              key={i}
              className="block w-[3px] rounded-full"
              style={{ height: h * 2, background: length && i / BARS.length < at / length ? "var(--ink)" : "color-mix(in oklch, var(--ink) 30%, transparent)" }}
            />
          ))}
        </span>
        <span className="mono w-9 text-right text-[12px] tabular-nums">{length ? time(playing ? at : length) : ""}</span>
      </div>
      <p className="mt-1.5 text-[13px] leading-snug text-ink/75">{text}</p>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setAt(0)}
      />
    </div>
  );
}
