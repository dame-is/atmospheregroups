// What the share pictures are drawn with (src/components/share/): the site's
// colors, the mark and the name, a group's cloud, and lines of fitted type.
//
// Next's ImageResponse draws these, which is not a browser: it lays out with
// flexbox only, so every box with more than one thing in it says
// `display: "flex"`; it reads plain colors, so nothing here uses the page's
// tokens; and its fonts are Roboto Flex fixed at a few settings
// (scripts/share-fonts.py), one family name each.

import type { CSSProperties } from "react";
import { cloudArt } from "@/components/cloud/Cloud";
import { baseline, type Face, type Fitted, SIZE } from "@/lib/share/fit";
import { site } from "@/lib/site";

export const W = SIZE.width;
export const H = SIZE.height;
/** The margin down each side, in px. */
export const SIDE = 62;

// The site's colors (src/app/site.css), by day and by night.
export const DAY = {
  paper: "#f1eee6",
  ink: "#121211",
  sky: "#2a5cf0",
  field: "#14864a",
  signal: "#eeb111",
};
export const NIGHT = {
  paper: "#0c1020",
  ink: "#eeebe3",
  sky: "#162d7c",
  field: "#0b4c2b",
  signal: "#eeb111",
};

// The groups out under the sky, as the foot draws them (Foot.tsx): the first
// five to rise out of the box on the landing page, in their shapes and their
// own colors, the book club first.
export const GROUPS = [
  { members: 58, seed: 40, tint: "#eeb111" },
  { members: 30, seed: 57, tint: "#c9b8ff" },
  { members: 36, seed: 74, tint: "#f1eee6" },
  { members: 24, seed: 91, tint: "#93e6bb" },
  { members: 28, seed: 108, tint: "#ffa3c9" },
] as const;

/** The family name each of the pictures' fonts goes by. */
export const FONT: Record<Face, string> = {
  display: "Display",
  brand: "Brand",
  text: "Text",
  title: "Title",
  strong: "Strong",
};

/** One color `t` of the way to another, both as #rrggbb. */
export function mix(from: string, to: string, t: number): string {
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) =>
      Math.round(part(from, i) + (part(to, i) - part(from, i)) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

// The mark (src/components/site/Mark.tsx): the front sheet in `color`, the
// two behind it that color mixed into `ground`, 42% and 70%, as its
// stylesheet has them, and the account's dot.
export function Mark({
  height,
  color,
  ground,
  dot = DAY.sky,
}: {
  height: number;
  color: string;
  ground: string;
  dot?: string;
}) {
  return (
    <svg width={(height * 22) / 14} height={height} viewBox="1 1 22 14" aria-hidden="true">
      <g fill={mix(ground, color, 0.42)}>
        <circle cx="5" cy="11" r="4" />
        <circle cx="11" cy="7" r="6" />
        <circle cx="18" cy="10" r="5" />
        <rect x="5" y="11" width="13" height="4" />
      </g>
      <g fill={mix(ground, color, 0.7)}>
        <circle cx="5.22" cy="12.04" r="2.96" />
        <circle cx="9.66" cy="9.08" r="4.44" />
        <circle cx="14.84" cy="11.3" r="3.7" />
        <rect x="5.22" y="12.04" width="9.62" height="2.96" />
      </g>
      <g fill={color}>
        <circle cx="11.9" cy="13" r="2" />
        <circle cx="14.9" cy="11" r="3" />
        <circle cx="18.4" cy="12.5" r="2.5" />
        <rect x="11.9" y="13" width="6.5" height="2" />
      </g>
      <circle fill={dot} cx="14.9" cy="11.4" r="1.5" />
    </svg>
  );
}

// The mark and the site's name beside it, as in the running head.
export function Brand({
  color,
  ground,
  dot,
  size = 30,
}: {
  color: string;
  ground: string;
  dot?: string;
  size?: number;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.6 }}>
      <Mark height={size * 1.06} color={color} ground={ground} dot={dot} />
      <span style={{ fontFamily: FONT.brand, fontSize: size, lineHeight: 1.2, color }}>
        {site.name}
      </span>
    </div>
  );
}

export interface CloudLook {
  members: number;
  seed: number;
  /** The group's own color. Without one it's drawn in `ink`. */
  tint?: string;
  ink?: string;
}

/** How tall a cloud `width` px wide stands, in px. */
export function cloudHeight(look: CloudLook, width: number): number {
  return width / cloudArt({ ...look, behind: DAY.sky }).aspect;
}

// A group's cloud (src/components/cloud/Cloud.tsx), `width` px wide with its
// top left corner at `left`, `top`. `behind` is the color it's on, and
// `light` says that's a light one, where a color's back sheets go deeper.
export function Cloud({
  look,
  behind,
  light,
  width,
  left,
  top,
}: {
  look: CloudLook;
  behind: string;
  light?: boolean;
  width: number;
  left: number;
  top: number;
}) {
  const art = cloudArt({ ...look, behind, light });
  const { box } = art;
  const id = `c${look.seed}-${look.members}-${Math.round(left)}-${Math.round(top)}`;
  return (
    <svg
      width={width}
      height={width / art.aspect}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      style={{ position: "absolute", left, top }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id}>
          <path d={art.back.d} />
        </clipPath>
      </defs>
      <path d={art.back.d} fill={art.back.fill} />
      <g clipPath={`url(#${id})`}>
        {art.front.map((sheet) => (
          <path key={sheet.d} d={sheet.d} fill={sheet.fill} />
        ))}
      </g>
      <circle
        cx={art.account.x}
        cy={art.account.y}
        r={art.ring.r}
        fill="none"
        stroke={art.ring.stroke}
        strokeWidth={0.008}
      />
      <circle cx={art.account.x} cy={art.account.y} r={art.dot.r} fill={art.dot.fill} />
    </svg>
  );
}

// Lines of fitted type (src/lib/share/fit.ts), each set on its own so it
// comes out as wide as it was measured. `stop` is a color for the full stop
// the last line ends on, if it does: the landing page draws its statements'
// in the signal mustard.
export function Lines({
  fitted,
  face,
  lead,
  color,
  track = 0,
  stop,
  style,
}: {
  fitted: Fitted;
  face: Face;
  lead: number;
  color: string;
  /** Letter spacing, in em. */
  track?: number;
  stop?: string;
  style?: CSSProperties;
}) {
  const type: CSSProperties = {
    fontFamily: FONT[face],
    fontSize: fitted.size,
    lineHeight: lead,
    letterSpacing: track * fitted.size,
    whiteSpace: "nowrap",
    color,
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", ...style }}>
      {fitted.lines.map((text, i) =>
        stop && i === fitted.lines.length - 1 && text.endsWith(".") ? (
          <div key={text} style={{ display: "flex" }}>
            <span style={type}>{text.slice(0, -1)}</span>
            <span style={{ ...type, color: stop }}>.</span>
          </div>
        ) : (
          <span key={text} style={type}>
            {text}
          </span>
        ),
      )}
    </div>
  );
}

/**
 * How far down the top of a block of fitted lines goes, in px, for its last
 * line's letters to stand on `y`: a word on the horizon, as the landing page
 * stands Groups on it.
 */
export function standOn(y: number, face: Face, fitted: Fitted, lead: number): number {
  return y - (fitted.lines.length - 1) * fitted.size * lead - baseline(face, fitted.size, lead);
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Clouds for a room in a picture: as many of `looks` as it has width for,
// side by side, none of them level with the next, the first the biggest.
// `most` is the widest a full-sized group's cloud is drawn, in px.
export function cloudsIn(
  room: Rect,
  looks: readonly CloudLook[],
  most = 210,
): { look: CloudLook; width: number; left: number; top: number }[] {
  if (room.w < 120 || room.h < 44) return [];
  const count = Math.min(looks.length, Math.max(1, Math.floor(room.w / 250)));
  const cell = room.w / count;
  // Where in its cell each one sits, across and down, 0 to 1.
  const ACROSS = [0.5, 0.42, 0.6, 0.38, 0.56];
  const DOWN = [0.7, 0.12, 0.5, 0.92, 0.3];
  // The book club goes in the middle cell, so it leads.
  const order = [...Array(count).keys()].sort(
    (a, b) => Math.abs(a - (count - 1) / 2) - Math.abs(b - (count - 1) / 2),
  );
  return looks.slice(0, count).map((look, i) => {
    const slot = order[i];
    const full = most * Math.sqrt(look.members / 58);
    const tall = cloudHeight(look, 1);
    const width = Math.min(full, cell * 0.78, room.h / tall);
    const height = width * tall;
    return {
      look,
      width,
      left: room.x + slot * cell + (cell - width) * ACROSS[slot % ACROSS.length],
      top: room.y + (room.h - height) * DOWN[slot % DOWN.length],
    };
  });
}
