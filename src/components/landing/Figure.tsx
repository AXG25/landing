import type { Look, Prop, Shape, Worker } from "./workers";

const INK = "var(--ink)";
const WHITE = "var(--paper)";
const HAIR = "oklch(0.3 0.05 45)";
const GREY = "oklch(0.9 0.006 250)";
const BERET = "oklch(0.27 0.02 265)";
const BLUSH = "oklch(0.72 0.14 20 / 0.5)";

const EYE_Y: Record<Shape, number> = { circle: 82, squircle: 80, pill: 68, square: 82 };
// body edge x at shoulder height (y ≈ 100), left and right
const SIDES: Record<Shape, [number, number]> = { circle: [20, 120], squircle: [18, 122], pill: [32, 108], square: [20, 120] };
// where the right hand grips each prop
const GRIP: Partial<Record<Prop, [number, number]>> = { calendar: [100, 136], notepad: [101, 133], bag: [121, 102], boxes: [99, 130] };

const stroke = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Body({ shape, color }: { shape: Shape; color: string }) {
  const p = { fill: color, ...stroke };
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

function PropArt({ prop }: { prop: Prop }) {
  switch (prop) {
    case "calendar":
      return (
        <g transform="translate(96 104) rotate(8)">
          <rect x="0" y="0" width="36" height="34" rx="5" fill={WHITE} {...stroke} />
          <rect x="1.5" y="1.5" width="33" height="8" rx="3" fill="var(--tomato)" />
          <path d="M0 11h36M9 -4v8M27 -4v8M10 21h5M21 21h5M10 28h5" fill="none" {...stroke} />
        </g>
      );
    case "notepad":
      return (
        <g transform="translate(98 100) rotate(-6)">
          <rect x="0" y="0" width="30" height="38" rx="3" fill={WHITE} {...stroke} />
          <path d="M7 11h16M7 19h16M7 27h10" fill="none" {...stroke} />
          <path d="M34 -6l8 4-20 40-8 -4z" fill="var(--sun)" {...stroke} />
        </g>
      );
    case "bubble":
      return (
        <g transform="translate(92 0)">
          <path d="M4 4h38a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H20l-10 9v-9H4a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill={WHITE} {...stroke} />
          <path d="M17 15a6 6 0 1 1 8 5.6c-1.4.6-2 1.4-2 2.9" fill="none" {...stroke} />
          <circle cx="23" cy="29" r="2" fill={INK} />
        </g>
      );
    case "headset":
      return (
        <g fill="none" {...stroke}>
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
          <path d="M10 14c0-12 20-12 20 0" fill="none" {...stroke} />
          <path d="M2 12h36l-3 32H5z" fill="var(--sun)" {...stroke} />
          <path d="M14 26c3 4 9 4 12 0" fill="none" {...stroke} />
        </g>
      );
    case "boxes":
      return (
        <g transform="translate(96 96)">
          <rect x="0" y="18" width="26" height="24" rx="2" fill="#c8a26a" {...stroke} />
          <rect x="18" y="26" width="22" height="16" rx="2" fill="#d9b882" {...stroke} />
          <rect x="6" y="0" width="20" height="18" rx="2" fill="#d9b882" {...stroke} />
          <path d="M13 18v-6M13 42v-10" fill="none" {...stroke} />
        </g>
      );
  }
}

// an arm is an ink outline with the body colour inside, so it reads as part of the figure
function Arm({ d, color }: { d: string; color: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth="10" />
      <path d={d} stroke={color} strokeWidth="4.5" />
    </g>
  );
}

function Hand({ at, color }: { at: [number, number]; color: string }) {
  return <circle cx={at[0]} cy={at[1]} r="6.5" fill={color} {...stroke} />;
}

function arms(look: Look, shape: Shape, prop: Prop) {
  const [L, R] = SIDES[shape];
  const out: { d: string; hand: [number, number] }[] = [];
  if (look.left === "wave") out.push({ d: `M${L + 8} 100Q${L - 10} 94 ${L - 11} 68`, hand: [L - 11, 64] });
  if (look.left === "down") out.push({ d: `M${L + 8} 102Q${L - 8} 110 ${L - 6} 126`, hand: [L - 6, 128] });
  if (look.left === "hip") out.push({ d: `M${L + 8} 94Q${L - 18} 102 ${L + 3} 120`, hand: [L + 3, 120] });
  if (look.right === "down") out.push({ d: `M${R - 8} 102Q${R + 8} 110 ${R + 6} 126`, hand: [R + 6, 128] });
  if (look.right === "hold" && GRIP[prop]) {
    const [gx, gy] = GRIP[prop]!;
    out.push({ d: `M${R - 10} 104Q${R + 4} 118 ${gx} ${gy}`, hand: [gx, gy] });
  }
  return out;
}

function Eye({ x, ey, side, kind, color }: { x: number; ey: number; side: -1 | 1; kind: Look["eyes"]; color: string }) {
  if (kind === "happy") {
    return <path d={`M${x - 9} ${ey + 3}Q${x} ${ey - 9} ${x + 9} ${ey + 3}`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
  }
  const small = kind === "small";
  const rx = small ? 8.5 : 11;
  const ry = small ? 9.5 : 12.5;
  return (
    <>
      <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill={WHITE} stroke={INK} strokeWidth="3" />
      <g className="pupil">
        <circle cx={x} cy={ey + 1} r={small ? 4.5 : 5.5} fill={INK} />
        <circle cx={x + 2} cy={ey - 1.5} r="1.6" fill={WHITE} />
      </g>
      {kind === "lidded" && (
        <path d={`M${x - rx} ${ey - 1}A${rx} ${ry} 0 0 1 ${x + rx} ${ey - 1}Z`} fill={color} {...stroke} />
      )}
      {kind === "lashes" && (
        <path d={`M${x + side * 8} ${ey - 9}l${side * 6} -5M${x + side * 2} ${ey - 12}l${side * 2} -6`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      )}
    </>
  );
}

function Brows({ kind, ey }: { kind: NonNullable<Look["brows"]>; ey: number }) {
  if (kind === "grey") {
    const d = `M42 ${ey - 16}Q52 ${ey - 22} 62 ${ey - 16}M78 ${ey - 16}Q88 ${ey - 22} 98 ${ey - 16}`;
    return (
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke={INK} strokeWidth="9" />
        <path d={d} stroke={GREY} strokeWidth="4.5" />
      </g>
    );
  }
  const d = {
    thick: `M41 ${ey - 19}Q52 ${ey - 25} 63 ${ey - 19}M77 ${ey - 19}Q88 ${ey - 25} 99 ${ey - 19}`,
    bushy: `M40 ${ey - 17}L62 ${ey - 20}M78 ${ey - 20}L100 ${ey - 17}`,
    raised: `M43 ${ey - 19}Q52 ${ey - 23} 61 ${ey - 19}M78 ${ey - 25}Q88 ${ey - 31} 98 ${ey - 23}`,
  }[kind];
  const w = { thick: 5, bushy: 7, raised: 3.5 }[kind];
  return <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" />;
}

function Mouth({ kind, ey }: { kind: Look["mouth"]; ey: number }) {
  const y = ey;
  switch (kind) {
    case "smile":
      return <path d={`M57 ${y + 22}q13 11 26 0`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    case "grin":
      return <path d={`M54 ${y + 22}q16 16 32 0z`} fill={INK} {...stroke} />;
    case "teeth":
      return (
        <>
          <path d={`M54 ${y + 22}q16 16 32 0z`} fill={INK} {...stroke} />
          <path d={`M57 ${y + 23.5}h26q-1.5 3.5-4 4.5h-18q-2.5-1-4-4.5z`} fill={WHITE} />
        </>
      );
    case "calm":
      return <path d={`M60 ${y + 25}q10 5 20 0`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    case "talk":
      return <ellipse cx="70" cy={y + 27} rx="6" ry="7.5" fill={INK} />;
    case "smirk":
      return <path d={`M60 ${y + 26}q12 6 23 -5`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
  }
}

function HairBack({ look }: { look: Look }) {
  if (look.hair === "ponytail")
    return <path d="M98 48C128 34 142 62 128 92C124 74 114 62 100 60Z" fill={HAIR} {...stroke} />;
  if (look.hair === "cap") return <path d="M30 58Q8 54 2 66Q16 70 30 66Z" fill="oklch(0.42 0.17 262)" {...stroke} />;
  return null;
}

function HairFront({ look }: { look: Look }) {
  switch (look.hair) {
    case "ponytail":
      return (
        <>
          <path d="M23 70A52 52 0 0 1 117 70C104 58 86 50 72 56C58 50 38 56 23 70Z" fill={HAIR} {...stroke} />
          <circle cx="104" cy="48" r="7" fill="var(--tomato)" {...stroke} />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M20 64Q20 30 70 30Q120 30 120 64Q70 54 20 64Z" fill="var(--cobalt)" {...stroke} />
          <circle cx="70" cy="31" r="3.5" fill={INK} />
        </>
      );
    case "tufts":
      return (
        <>
          {[
            [30, 56, 7],
            [27, 66, 7],
            [31, 75, 6],
            [110, 56, 7],
            [113, 66, 7],
            [109, 75, 6],
          ].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={GREY} stroke={INK} strokeWidth="2.5" />
          ))}
          <path d="M58 33q12-6 24 0" fill="none" stroke={WHITE} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </>
      );
    case "curls":
      return (
        <>
          {[
            [27, 67],
            [41, 51],
            [61, 43],
            [79, 43],
            [99, 51],
            [113, 67],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="13" fill={HAIR} {...stroke} />
          ))}
        </>
      );
    case "beret":
      return (
        <>
          <path d="M80 30l2-8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="76" cy="42" rx="42" ry="12" transform="rotate(-10 76 42)" fill={BERET} {...stroke} />
        </>
      );
    default:
      return null;
  }
}

function Glasses({ ey }: { ey: number }) {
  return (
    <>
      <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
        <circle cx="52" cy={ey} r="15" fill="oklch(1 0 0 / 0.16)" />
        <circle cx="88" cy={ey} r="15" fill="oklch(1 0 0 / 0.16)" />
        <path d={`M67 ${ey}q3-4 6 0M37 ${ey - 2}L32 ${ey - 5}M103 ${ey - 2}L108 ${ey - 5}`} />
      </g>
      <path d={`M43 ${ey - 8}q4-4 9-4M79 ${ey - 8}q4-4 9-4`} fill="none" stroke={WHITE} strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

export default function Figure({
  w,
  blank = false,
  blinkDelay = 0,
  className = "",
  title,
}: {
  w?: Worker;
  blank?: boolean;
  blinkDelay?: number;
  className?: string;
  title?: string;
}) {
  const a11y = { role: title ? "img" : undefined, "aria-hidden": title ? undefined : true, "aria-label": title };

  if (blank || !w) {
    return (
      <svg viewBox="0 0 140 164" className={className} {...a11y}>
        <ellipse cx="70" cy="156" rx="40" ry="5" fill="oklch(0.2 0.02 265 / 0.12)" />
        <rect x="44" y="138" width="16" height="16" rx="7" fill={INK} />
        <rect x="80" y="138" width="16" height="16" rx="7" fill={INK} />
        <rect x="20" y="44" width="100" height="100" rx="34" fill={WHITE} stroke={INK} strokeWidth="3" strokeDasharray="9 7" />
        <g style={{ ["--blink-delay" as string]: `${blinkDelay}s` }}>
          {([52, 88] as const).map((x, i) => (
            <g key={x} className="eye">
              <Eye x={x} ey={82} side={i ? 1 : -1} kind="round" color={WHITE} />
            </g>
          ))}
        </g>
        <path d="M58 112h24M70 100v24" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  const { shape, prop, color, look } = w;
  const ey = EYE_Y[shape];
  const limbs = arms(look, shape, prop);

  return (
    <svg viewBox="0 0 140 164" className={className} {...a11y}>
      <ellipse cx="70" cy="156" rx="40" ry="5" fill="oklch(0.2 0.02 265 / 0.12)" />
      <g transform={`rotate(${look.tilt} 70 150)`}>
        <rect x="44" y="138" width="16" height="16" rx="7" fill={INK} />
        <rect x="80" y="138" width="16" height="16" rx="7" fill={INK} />
        <HairBack look={look} />
        {limbs.map((l) => (
          <Arm key={l.d} d={l.d} color={color} />
        ))}
        <Body shape={shape} color={color} />
        <HairFront look={look} />
        {look.blush && (
          <>
            <ellipse cx="38" cy={ey + 17} rx="7" ry="4.5" fill={BLUSH} />
            <ellipse cx="102" cy={ey + 17} rx="7" ry="4.5" fill={BLUSH} />
          </>
        )}
        {look.mark && <circle cx="97" cy={ey + 22} r="2" fill={INK} />}
        <g style={{ ["--blink-delay" as string]: `${blinkDelay}s` }}>
          {([52, 88] as const).map((x, i) => (
            <g key={x} className="eye">
              <Eye x={x} ey={ey} side={i ? 1 : -1} kind={look.eyes} color={color} />
            </g>
          ))}
        </g>
        {look.glasses && <Glasses ey={ey} />}
        {look.brows && <Brows kind={look.brows} ey={ey} />}
        {look.mustache && (
          <path
            d={`M48 ${ey + 21}Q58 ${ey + 11} 70 ${ey + 17}Q82 ${ey + 11} 92 ${ey + 21}Q82 ${ey + 28} 70 ${ey + 22}Q58 ${ey + 28} 48 ${ey + 21}Z`}
            fill={INK}
          />
        )}
        <Mouth kind={look.mouth} ey={look.mustache ? ey + 8 : ey} />
        <PropArt prop={prop} />
        {look.pencil && (
          <g transform="translate(104 34) rotate(35)">
            <rect x="0" y="0" width="28" height="7" rx="1.5" fill="var(--sun)" stroke={INK} strokeWidth="2.5" />
            <path d="M28 0l8 3.5-8 3.5z" fill="#f2d6b3" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}
        {limbs.map((l) => (
          <Hand key={`h${l.d}`} at={l.hand} color={color} />
        ))}
      </g>
    </svg>
  );
}
