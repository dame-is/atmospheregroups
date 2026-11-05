"use client";

// Draws a group's mark from its spec, as one square SVG. The text is measured
// with the real font, so letters sit in the middle by their ink, not by the
// font's line box, whatever the face. The same drawing is what gets exported.

import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { markFontVars } from "./fonts";
import { shapePath } from "./shapes";
import { BUSY_BGS, contrast, font, type MarkSpec, markLines, mix, type Place } from "./spec";

/* Measuring text ------------------------------------------------------------- */

// The ink box of a line set at 100px: how far it reaches left of the pen,
// right of it, above the baseline and below it.
interface Ink {
  l: number;
  r: number;
  a: number;
  d: number;
}

const measured = new Map<string, Ink>();
let pad: CanvasRenderingContext2D | null = null;

function measure(fontStr: string, text: string, loaded: boolean): Ink {
  const key = `${fontStr}|${text}`;
  const hit = measured.get(key);
  if (hit) return hit;
  pad ??= document.createElement("canvas").getContext("2d");
  if (!pad) return guess(text);
  pad.font = fontStr;
  const m = pad.measureText(text);
  const ink = {
    l: m.actualBoundingBoxLeft,
    r: m.actualBoundingBoxRight,
    a: m.actualBoundingBoxAscent,
    d: m.actualBoundingBoxDescent,
  };
  if (!(ink.l + ink.r > 0) || !(ink.a + ink.d > 0)) return guess(text);
  if (loaded) measured.set(key, ink);
  return ink;
}

// Before the font is measured (and in the prerendered HTML), a fair guess.
function guess(text: string): Ink {
  return { l: 0, r: Array.from(text).length * 60, a: 72, d: 0 };
}

function useInk(
  svg: RefObject<SVGSVGElement | null>,
  spec: MarkSpec,
  lines: string[],
): Ink[] | null {
  const [ink, setInk] = useState<Ink[] | null>(null);
  const def = font(spec.font);
  const key = `${spec.font}|${spec.weight}|${spec.italic}|${lines.join("\n")}`;

  // biome-ignore lint/correctness/useExhaustiveDependencies: key covers the inputs
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el || !lines.length) {
      setInk(null);
      return;
    }
    const resolved = getComputedStyle(el).getPropertyValue(def.vars).trim();
    const family = resolved || def.css.replace(/^var\([^)]*\),\s*/, "");
    const fontStr = `${spec.italic ? "italic " : ""}${spec.weight} 100px ${family}`;
    const sample = lines.join("");
    let alive = true;
    const run = () => {
      if (!alive) return;
      const loaded = document.fonts.check(fontStr, sample);
      setInk(lines.map((t) => measure(fontStr, t, loaded)));
    };
    run();
    document.fonts
      .load(fontStr, sample)
      .then(run)
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  return ink;
}

/* Layout ---------------------------------------------------------------------- */

interface Box {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

// How much of each shape's box text can safely use when it sits on the
// shape, and where in it.
const ROOM: Partial<Record<MarkSpec["shape"], [number, number, number]>> = {
  circle: [0.68, 0, 0],
  ring: [0.46, 0, 0],
  square: [0.78, 0, 0],
  diamond: [0.5, 0, 0],
  triangle: [0.42, 0, 16],
  hexagon: [0.7, 0, 0],
  arch: [0.5, 0, -8],
  star: [0.42, 0, 4],
  burst: [0.64, 0, 0],
  spark: [0.3, 0, 0],
  flower: [0.62, 0, 0],
  clover: [0.56, 0, 0],
  heart: [0.52, 0, -6],
  moon: [0.4, -12, 6],
  bolt: [0.3, 0, 0],
  leaf: [0.36, 0, 6],
  drop: [0.5, 0, 14],
  plus: [0.4, 0, 0],
  wave: [0.8, 0, 0],
  book: [0.6, 0, 2],
  cloud: [0.56, 2, 8],
  smile: [0.5, 0, 0],
  blob: [0.62, 0, 0],
};

function shapeScale(spec: MarkSpec) {
  const k: Record<Place, number> = { center: 0.84, rise: 0.9, corner: 1, above: 0.34, tile: 1 };
  return k[spec.place] * spec.shapeSize;
}

function origin(place: Place): [number, number] {
  if (place === "rise") return [50, 104];
  if (place === "corner") return [88, 12];
  if (place === "above") return [50, 29];
  return [50, 50];
}

// Text sits on the shape when the shape is behind it; otherwise on the
// background.
export function textOnShape(spec: MarkSpec) {
  return spec.place === "center" && spec.shape !== "none";
}

function textBox(spec: MarkSpec): Box {
  const k = shapeScale(spec);
  let box: Box;
  if (spec.shape === "none" || spec.place === "tile") {
    box = { cx: 50, cy: 50, w: 78, h: 62 };
  } else if (spec.place === "center") {
    const [f, ox, oy] = ROOM[spec.shape] ?? [0.6, 0, 0];
    box = { cx: 50 + ox * k, cy: 50 + oy * k, w: 100 * k * f, h: 100 * k * f * 0.9 };
  } else if (spec.place === "rise") {
    const top = 104 - 50 * k;
    const bottom = Math.min(58, top - 5);
    box = { cx: 50, cy: (12 + bottom) / 2, w: 80, h: Math.max(18, bottom - 12) };
  } else if (spec.place === "corner") {
    // Below and left of the shape, which reaches down from the corner.
    const top = Math.max(30, Math.min(64, 12 + 50 * k * 0.72 + 4));
    box = { cx: 46, cy: (top + 91) / 2, w: 78, h: 91 - top };
  } else {
    const top = 29 + 50 * k + 5;
    box = { cx: 50, cy: (top + 90) / 2, w: 78, h: Math.max(18, 90 - top) };
  }
  if (spec.ring) {
    box.w = Math.min(box.w, 52);
    box.h = Math.min(box.h, 46);
    box.cy = Math.max(33, Math.min(67, box.cy));
  }
  return {
    ...box,
    w: Math.min(92, box.w * spec.textSize),
    h: Math.min(92, box.h * spec.textSize),
  };
}

/* Drawing -------------------------------------------------------------------- */

function rand(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function dot(x: number, y: number, rad: number) {
  return `M${(x - rad).toFixed(2)} ${y.toFixed(2)}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0Z`;
}

function Background({ spec, id }: { spec: MarkSpec; id: string }) {
  const { bg, bg2 } = spec.colors;
  const [ox, oy] = origin(spec.place);
  const fill = <rect width="100" height="100" fill={bg} />;
  let extra: ReactNode = null;
  switch (spec.bg) {
    case "gradient":
      return (
        <>
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={bg} />
              <stop offset="1" stopColor={bg2} />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill={`url(#${id}g)`} />
        </>
      );
    case "split":
      extra = <path d="M0 100L100 0V100Z" fill={bg2} />;
      break;
    case "horizon":
      extra = <rect y="62" width="100" height="38" fill={bg2} />;
      break;
    case "rays": {
      const n = 14;
      const R = 180;
      const d = Array.from({ length: n }, (_, i) => {
        const a0 = ((i * 2) / (n * 2)) * Math.PI * 2;
        const a1 = ((i * 2 + 1) / (n * 2)) * Math.PI * 2;
        return `M${ox} ${oy}L${(ox + Math.cos(a0) * R).toFixed(2)} ${(oy + Math.sin(a0) * R).toFixed(2)}L${(ox + Math.cos(a1) * R).toFixed(2)} ${(oy + Math.sin(a1) * R).toFixed(2)}Z`;
      }).join("");
      extra = <path d={d} fill={bg2} />;
      break;
    }
    case "rings":
      extra = Array.from({ length: 18 }, (_, i) => 170 - i * 9.5)
        .filter((rad) => rad > 0)
        .map((rad, i) => <circle key={rad} cx={ox} cy={oy} r={rad} fill={i % 2 ? bg : bg2} />);
      break;
    case "stripes":
      extra = (
        <path
          transform="rotate(-45 50 50)"
          fill={bg2}
          d={Array.from({ length: 13 }, (_, i) => `M${-40 + i * 15} -40h7.5v180h-7.5Z`).join("")}
        />
      );
      break;
    case "dots": {
      let d = "";
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 7; col++) {
          d += dot(col * 16 + (row % 2 ? 8 : 0) + 2, row * 16 + 2, 2.8);
        }
      }
      extra = <path d={d} fill={bg2} />;
      break;
    }
    case "checks": {
      let d = "";
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if ((col + row) % 2) d += `M${col * 12.5} ${row * 12.5}h12.5v12.5h-12.5Z`;
        }
      }
      extra = <path d={d} fill={bg2} />;
      break;
    }
    case "grid":
      extra = (
        <path
          d={Array.from(
            { length: 9 },
            (_, i) => `M${(i + 1) * 10} 0V100M0 ${(i + 1) * 10}H100`,
          ).join("")}
          stroke={bg2}
          strokeWidth="0.9"
        />
      );
      break;
    case "confetti": {
      const r = rand(spec.seed * 31 + 5);
      let d = "";
      for (let i = 0; i < 26; i++) {
        const x = r() * 100;
        const y = r() * 100;
        const a = r() * Math.PI;
        const kind = i % 3;
        if (kind === 0) d += dot(x, y, 2.4);
        else {
          const pts: [number, number][] =
            kind === 1
              ? [
                  [-4, -1.5],
                  [4, -1.5],
                  [4, 1.5],
                  [-4, 1.5],
                ]
              : [
                  [0, -3],
                  [3, 2.2],
                  [-3, 2.2],
                ];
          d += `${pts
            .map(([px, py], j) => {
              const qx = x + px * Math.cos(a) - py * Math.sin(a);
              const qy = y + px * Math.sin(a) + py * Math.cos(a);
              return `${j ? "L" : "M"}${qx.toFixed(2)} ${qy.toFixed(2)}`;
            })
            .join("")}Z`;
        }
      }
      extra = <path d={d} fill={bg2} />;
      break;
    }
  }
  return (
    <>
      {fill}
      {extra}
    </>
  );
}

function Shape({ spec }: { spec: MarkSpec }) {
  const def = shapePath(spec.shape, spec.seed);
  if (!def) return null;
  const k = shapeScale(spec);
  const rule = def.evenodd ? "evenodd" : undefined;
  if (spec.place === "tile") {
    const n = Math.max(2, Math.min(7, Math.round(4 / spec.shapeSize)));
    const cell = 100 / n;
    const sk = (0.6 * cell) / 100;
    const items: ReactNode[] = [];
    for (let col = -1; col <= n; col++) {
      for (let row = -1; row <= n; row++) {
        const x = col * cell + cell / 2;
        const y = row * cell + cell / 2 + (col % 2 ? cell / 2 : 0);
        items.push(
          <path
            key={`${col}-${row}`}
            d={def.d}
            fillRule={rule}
            transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${spec.rotate}) scale(${sk.toFixed(4)}) translate(-50 -50)`}
          />,
        );
      }
    }
    return <g fill={spec.colors.shape}>{items}</g>;
  }
  const [x, y] = origin(spec.place);
  return (
    <path
      d={def.d}
      fillRule={rule}
      fill={spec.colors.shape}
      transform={`translate(${x} ${y}) rotate(${spec.rotate}) scale(${k.toFixed(4)}) translate(-50 -50)`}
    />
  );
}

function Ring({ spec, id }: { spec: MarkSpec; id: string }) {
  const R = 41.5;
  const words = spec.name.trim().replace(/\s+/g, " ").toUpperCase() || "OUR GROUP";
  const unit = `${words} • `;
  const around = 2 * Math.PI * R;
  // Roughly how long one pass is at 7px: repeat to fill the circle.
  const reps = Math.max(1, Math.round(around / (Array.from(unit).length * 7 * 0.62)));
  const text = unit.repeat(reps);
  const size = Math.min(8, around / (Array.from(text).length * 0.6));
  const busy = BUSY_BGS.includes(spec.bg) || spec.place === "tile";
  return (
    <>
      <defs>
        <path id={`${id}r`} d={`M50 ${50 - R}A${R} ${R} 0 1 1 49.99 ${50 - R}`} />
      </defs>
      {busy && (
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke={spec.colors.bg}
          strokeWidth={size * 1.6}
        />
      )}
      <text
        fill={spec.colors.ink}
        fontSize={size}
        fontFamily={font(spec.font).css}
        fontWeight={spec.weight}
        fontStyle={spec.italic ? "italic" : undefined}
        dominantBaseline="central"
      >
        <textPath href={`#${id}r`} textLength={around - 0.5} lengthAdjust="spacing">
          {text}
        </textPath>
      </text>
    </>
  );
}

function Lines({ spec, lines, ink }: { spec: MarkSpec; lines: string[]; ink: Ink[] | null }) {
  const boxes = ink && ink.length === lines.length ? ink : lines.map(guess);
  const gap = 12;
  let y = 0;
  const placed = boxes.map((b, i) => {
    y += (i ? gap : 0) + b.a;
    const at = y;
    y += b.d;
    return at;
  });
  const bw = Math.max(...boxes.map((b) => b.l + b.r));
  const bh = y;
  const box = textBox(spec);
  const s = Math.min(box.w / bw, box.h / bh);
  const tx = box.cx - (bw * s) / 2;
  const ty = box.cy - (bh * s) / 2;
  const onShape = textOnShape(spec);
  const behind = onShape ? spec.colors.shape : spec.colors.bg;
  // The shadow takes the other color in play; if that's too close to the
  // text it would read as a blur, so it becomes a tint of the text instead.
  const other = onShape ? spec.colors.bg : spec.colors.shape;
  const shadowColor =
    contrast(other, spec.colors.ink) >= 1.8 && contrast(other, behind) >= 1.25
      ? other
      : mix(behind, spec.colors.ink, 0.32);
  const off = Math.max(1.4, Math.min(4, bh * s * 0.07)) / s;
  const def = font(spec.font);
  const common = {
    fontFamily: def.css,
    fontWeight: spec.weight,
    fontStyle: spec.italic ? "italic" : undefined,
    fontSize: 100,
  };
  const set = (fill: string, dx: number, extra: Record<string, unknown> = {}) =>
    lines.map((line, i) => (
      <text
        // biome-ignore lint/suspicious/noArrayIndexKey: lines can repeat
        key={i}
        x={(bw - (boxes[i].l + boxes[i].r)) / 2 + boxes[i].l + dx}
        y={placed[i] + dx}
        fill={fill}
        {...common}
        {...extra}
      >
        {line}
      </text>
    ));
  return (
    <g transform={`translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${s.toFixed(5)})`}>
      {spec.effect === "shadow" && set(shadowColor, off)}
      {spec.effect === "outline"
        ? set(spec.colors.ink, 0, {
            stroke: behind,
            strokeWidth: 5.5 / s,
            strokeLinejoin: "round",
            paintOrder: "stroke",
          })
        : set(spec.colors.ink, 0)}
    </g>
  );
}

/* The mark --------------------------------------------------------------------- */

export function Mark({
  spec,
  size,
  label,
  className,
  style,
  svgRef,
}: {
  spec: MarkSpec;
  // A number of pixels or any CSS length. Leave it out to fill the width.
  size?: number | string;
  label?: string;
  className?: string;
  style?: CSSProperties;
  svgRef?: RefObject<SVGSVGElement | null>;
}) {
  const own = useRef<SVGSVGElement>(null);
  const ref = svgRef ?? own;
  const id = `mk${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const lines = markLines(spec);
  const ink = useInk(ref, spec, lines);
  const dim = size ?? "100%";
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      width={dim}
      height={dim}
      className={`${markFontVars} ${className ?? ""}`}
      style={{ display: "block", flex: "none", ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={`${id}c`}>
          <rect width="100" height="100" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <Background spec={spec} id={id} />
        <Shape spec={spec} />
        {spec.ring && <Ring spec={spec} id={id} />}
        {lines.length > 0 && <Lines spec={spec} lines={lines} ink={ink} />}
      </g>
    </svg>
  );
}
