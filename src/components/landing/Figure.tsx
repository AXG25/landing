import type { Prop, Shape } from "./workers";

const INK = "var(--ink)";
const WHITE = "var(--paper)";

function Body({ shape, color }: { shape: Shape; color: string }) {
  const p = { fill: color, stroke: INK, strokeWidth: 3 };
  switch (shape) {
    case "circle":
      return <circle cx="70" cy="92" r="52" {...p} />;
    case "squircle":
      return <rect x="18" y="40" width="104" height="104" rx="38" {...p} />;
    case "pill":
      return <rect x="32" y="22" width="76" height="122" rx="38" {...p} />;
    case "square":
      return <rect x="20" y="44" width="100" height="100" rx="14" {...p} />;
  }
}

// eye height per shape so faces sit naturally
const EYE_Y: Record<Shape, number> = { circle: 82, squircle: 80, pill: 68, square: 82 };

function Accessory({ prop }: { prop: Prop }) {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (prop) {
    case "calendar":
      return (
        <g transform="translate(96 104) rotate(8)">
          <rect x="0" y="0" width="36" height="34" rx="5" fill={WHITE} {...s} />
          <path d="M0 11h36" {...s} fill="none" />
          <rect x="1.5" y="1.5" width="33" height="8" rx="3" fill="var(--tomato)" />
          <path d="M9 -4v8M27 -4v8" {...s} />
          <path d="M10 21h5M21 21h5M10 28h5" {...s} />
        </g>
      );
    case "notepad":
      return (
        <g transform="translate(98 100) rotate(-6)">
          <rect x="0" y="0" width="30" height="38" rx="3" fill={WHITE} {...s} />
          <path d="M7 11h16M7 19h16M7 27h10" {...s} />
          <path d="M34 -6l8 4-20 40-8 -4z" fill="var(--sun)" {...s} />
        </g>
      );
    case "bubble":
      return (
        <g transform="translate(92 0)">
          <path d="M4 4h38a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H20l-10 9v-9H4a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill={WHITE} {...s} />
          <path d="M17 15a6 6 0 1 1 8 5.6c-1.4.6-2 1.4-2 2.9" fill="none" {...s} />
          <circle cx="23" cy="29" r="2" fill={INK} />
        </g>
      );
    case "headset":
      return (
        <g fill="none" {...s}>
          <path d="M24 86a46 46 0 0 1 92 0" strokeWidth="5" />
          <rect x="14" y="78" width="16" height="26" rx="7" fill={INK} />
          <rect x="110" y="78" width="16" height="26" rx="7" fill={INK} />
          <path d="M22 104c0 18 14 24 30 24" />
          <circle cx="56" cy="128" r="5" fill={INK} />
        </g>
      );
    case "bag":
      return (
        <g transform="translate(100 98)">
          <path d="M10 14c0-12 20-12 20 0" fill="none" {...s} />
          <path d="M2 12h36l-3 32H5z" fill="var(--sun)" {...s} />
          <path d="M14 26c3 4 9 4 12 0" fill="none" {...s} />
        </g>
      );
    case "boxes":
      return (
        <g transform="translate(96 96)">
          <rect x="0" y="18" width="26" height="24" rx="2" fill="#c8a26a" {...s} />
          <rect x="18" y="26" width="22" height="16" rx="2" fill="#d9b882" {...s} />
          <rect x="6" y="0" width="20" height="18" rx="2" fill="#d9b882" {...s} />
          <path d="M13 18v-6M13 42v-10" {...s} />
        </g>
      );
    case "plus":
      return null;
  }
}

export default function Figure({
  shape,
  prop,
  color,
  blinkDelay = 0,
  mood = "smile",
  className = "",
  title,
}: {
  shape: Shape;
  prop: Prop;
  color: string;
  blinkDelay?: number;
  mood?: "smile" | "grin" | "calm";
  className?: string;
  title?: string;
}) {
  const ey = EYE_Y[shape];
  const blank = prop === "plus";
  return (
    <svg viewBox="0 0 140 164" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {/* shadow + feet */}
      <ellipse cx="70" cy="156" rx="40" ry="5" fill="oklch(0.2 0.02 265 / 0.12)" />
      <rect x="44" y="138" width="16" height="16" rx="7" fill={INK} />
      <rect x="80" y="138" width="16" height="16" rx="7" fill={INK} />
      {blank ? (
        <rect x="20" y="44" width="100" height="100" rx="34" fill={WHITE} stroke={INK} strokeWidth="3" strokeDasharray="9 7" />
      ) : (
        <Body shape={shape} color={color} />
      )}
      {prop === "headset" ? null : <Accessory prop={prop} />}
      {/* eyes */}
      <g style={{ ["--blink-delay" as string]: `${blinkDelay}s` }}>
        {[52, 88].map((x) => (
          <g key={x} className="eye">
            <ellipse cx={x} cy={ey} rx="11" ry="12.5" fill={WHITE} stroke={INK} strokeWidth="3" />
            <g className="pupil">
              <circle cx={x} cy={ey + 1} r="5.5" fill={INK} />
              <circle cx={x + 2} cy={ey - 1.5} r="1.6" fill={WHITE} />
            </g>
          </g>
        ))}
      </g>
      {/* mouth */}
      {blank ? (
        <path d="M58 112h24M70 100v24" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      ) : mood === "grin" ? (
        <path d={`M54 ${ey + 24}q16 16 32 0z`} fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ) : mood === "calm" ? (
        <path d={`M60 ${ey + 25}q10 5 20 0`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d={`M57 ${ey + 22}q13 11 26 0`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {prop === "headset" ? <Accessory prop={prop} /> : null}
    </svg>
  );
}
