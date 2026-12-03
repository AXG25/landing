import type { Worker } from "./workers";
import feet from "./feet.json";

type Foot = [number, number, number];
const FEET = feet as unknown as Record<string, Foot>;

// Plush renders from scripts/characters (480×480 crop, transparent, shared camera so scale matches).
// A floating figure casts a floor shadow where plush.py measured its base; the shadow shrinks as it rises.
export default function Figure({ w, blank, float, delay = 0, title }: { w?: Worker; blank?: boolean; float?: boolean; delay?: number; title?: string }) {
  const id = blank ? "tuyo" : w!.id;
  const [x, y, width] = FEET[id];
  return (
    <span className="relative block" style={float ? ({ "--d": `${-delay}s` } as React.CSSProperties) : undefined}>
      {float && <span aria-hidden className="floor floor-bob" style={{ left: `${x}%`, top: `${y + 8}%`, width: `${width * 0.85}%` }} />}
      <img
        src={`/workers/${id}.webp`}
        alt={title ?? ""}
        width={480}
        height={480}
        decoding="async"
        draggable={false}
        className={`relative block h-auto w-full select-none ${float ? "bob" : ""}`}
      />
    </span>
  );
}
