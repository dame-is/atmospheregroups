// The camera over the map: a center in map units and a zoom (CSS pixels per
// map unit). Each stop asks for a framing; flights between them follow the
// smooth zoom and pan path of van Wijk and Nuij, so long hops pull back and
// short ones glide.

import { H, type Pt, type Stop, W } from "./geo";

export interface Cam {
  x: number;
  y: number;
  z: number;
}

export const MOBILE = 900; // below this the card is a sheet at the bottom
export const COMPACT = 1180; // below this the legend folds into a button
export const LEGEND_W = 284;
const MARGIN = 0; // how far past the sheet edge the free window may look, in map units

export function transformOf(c: Cam, vw: number, vh: number): string {
  const tx = vw / 2 - c.x * c.z;
  const ty = vh / 2 - c.y * c.z;
  return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${c.z.toFixed(5)})`;
}

export function coverZoom(vw: number, vh: number): number {
  return Math.max(vw / W, vh / H);
}

export function cardWidth(vw: number): number {
  return Math.round(Math.min(372, Math.max(300, vw * 0.27)));
}

// The overview, repeated in the inline script that frames the map before
// the page's JavaScript runs.
export const OVERVIEW_X = 1250;
export const OVERVIEW_MOBILE_X = 1480;

export function overviewCam(vw: number, vh: number): Cam {
  const z = coverZoom(vw, vh);
  const hw = vw / 2 / z;
  const x = vw < MOBILE ? OVERVIEW_MOBILE_X : OVERVIEW_X;
  return { x: Math.min(W - hw, Math.max(hw, x)), y: H / 2, z };
}

export interface Target {
  cam: Cam;
  anchor: Pt; // where the stop's focus lands on screen
  cardX: number;
  cardW: number;
}

// Where the camera goes for a stop. On a wide screen the stop's frame is
// fitted into the space the card and the legend leave free; on a phone the
// focus sits in the middle of the space above the card.
export function targetFor(stop: Stop, vw: number, vh: number, cardH = 300): Target {
  const mobile = vw < MOBILE;
  const cover = coverZoom(vw, vh);
  const cardW = cardWidth(vw);
  if (stop.id === "overview") {
    return { cam: overviewCam(vw, vh), anchor: [vw / 2, vh / 2], cardX: 0, cardW };
  }
  const band = mobile ? 14 : 26;
  // The free window: the part of the screen the card and legend leave open.
  let wx0: number;
  let wx1: number;
  let wy0: number;
  let wy1: number;
  let z: number;
  let x: number;
  let y: number;
  let cardX = 0;
  if (mobile) {
    const f = stop.mfocus ?? stop.focus;
    z = Math.max(cover, stop.mzoom);
    wx0 = band + 8;
    wx1 = vw - band - 8;
    wy0 = band + 56;
    wy1 = Math.max(wy0 + 160, vh - 72 - cardH - 8);
    x = f[0] - ((wx0 + wx1) / 2 - vw / 2) / z;
    y = f[1] - ((wy0 + wy1) / 2 - vh / 2) / z;
  } else {
    const left = band + 16;
    const right = vw - band - 16 - (vw >= COMPACT ? LEGEND_W + 24 : 0);
    const gap = 56;
    wx0 = left;
    wx1 = right;
    wy0 = band + 70;
    wy1 = vh - 84;
    if (stop.side === "left") {
      cardX = left;
      wx0 = left + cardW + gap;
    } else {
      cardX = right - cardW;
      wx1 = right - cardW - gap;
    }
    const [fx0, fy0, fx1, fy1] = stop.frame;
    const fit = Math.min((wx1 - wx0) / (fx1 - fx0), (wy1 - wy0) / (fy1 - fy0));
    z = Math.min(1.8, Math.max(cover, fit));
    x = (fx0 + fx1) / 2 - ((wx0 + wx1) / 2 - vw / 2) / z;
    y = (fy0 + fy1) / 2 - ((wy0 + wy1) / 2 - vh / 2) / z;
  }
  // Keep the free window on the sheet. What the panels cover may run past
  // its edge.
  x = clampAxis(x, z, vw, wx0, wx1, W);
  y = clampAxis(y, z, vh, band, mobile ? wy1 : vh - band, H);
  return {
    cam: { x, y, z },
    anchor: [(stop.focus[0] - x) * z + vw / 2, (stop.focus[1] - y) * z + vh / 2],
    cardX,
    cardW,
  };
}

// Clamps a camera axis so the window [w0, w1] (screen pixels) stays within
// [0, size] in map units, give or take the margin.
function clampAxis(c: number, z: number, v: number, w0: number, w1: number, size: number): number {
  const lo = -MARGIN - (w0 - v / 2) / z; // window's near edge at -MARGIN
  const hi = size + MARGIN - (w1 - v / 2) / z; // window's far edge at size + MARGIN
  return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, c));
}

// Reads the camera back from a computed transform, for when a flight is
// interrupted part way.
export function camFromMatrix(m: string, vw: number, vh: number): Cam | undefined {
  const v = m
    .match(/matrix\(([^)]+)\)/)?.[1]
    .split(",")
    .map(Number);
  if (!v || v.length < 6 || !v[0]) return undefined;
  const z = v[0];
  return { x: (vw / 2 - v[4]) / z, y: (vh / 2 - v[5]) / z, z };
}

// van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003), in
// the form d3-interpolate uses. Works on [x, y, width of the view in units].
export function zoomPath(a: Cam, b: Cam, vw: number) {
  const rho = 1.25;
  const rho2 = rho * rho;
  const rho4 = rho2 * rho2;
  const [ux0, uy0, w0] = [a.x, a.y, vw / a.z];
  const [ux1, uy1, w1] = [b.x, b.y, vw / b.z];
  const dx = ux1 - ux0;
  const dy = uy1 - uy0;
  const d2 = dx * dx + dy * dy;
  let at: (t: number) => Cam;
  let S: number;
  if (d2 < 1e-6) {
    S = Math.log(w1 / w0) / rho;
    at = (t) => ({ x: ux0 + t * dx, y: uy0 + t * dy, z: vw / (w0 * Math.exp(rho * t * S)) });
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / rho;
    at = (t) => {
      const s = t * S;
      const c0 = Math.cosh(r0);
      const u = (w0 / (rho2 * d1)) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return { x: ux0 + u * dx, y: uy0 + u * dy, z: vw / ((w0 * c0) / Math.cosh(rho * s + r0)) };
    };
  }
  return { at, duration: Math.min(1700, Math.max(720, Math.abs(S) * 560)) };
}

export function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
