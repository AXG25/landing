import type { Worker } from "./workers";

// Plush renders from scripts/characters (480×480 crop, transparent, shared camera so scale matches).
export default function Figure({ w, blank, float, delay = 0, className = "", title }: { w?: Worker; blank?: boolean; float?: boolean; delay?: number; className?: string; title?: string }) {
  const src = blank ? "/workers/tuyo.webp" : `/workers/${w!.id}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={title ?? ""}
      width={480}
      height={480}
      decoding="async"
      draggable={false}
      className={`block h-auto w-full select-none ${float ? "bob" : ""} ${className}`}
      style={float ? ({ "--d": `${-delay}s` } as React.CSSProperties) : undefined}
    />
  );
}
