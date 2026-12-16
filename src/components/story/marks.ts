// The story's drawing kit: small SVG marks (files, folders, windows, a server, a pass) built once
// per scene and then moved by setting attributes. Corners are square, as the site's are; only
// people's pictures are round.

const NS = "http://www.w3.org/2000/svg";

export type Pt = readonly [number, number];
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ---------------------------------------------------------------- timing

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
// Eases out past the end and settles back, for things that pop into place.
const pop = (u: number) => {
  const c = 1.6;
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
};
/** How far through a step that starts at `a` and lasts `d` seconds, at `t`, from 0 to 1. */
export const lin = (t: number, a: number, d: number) => clamp((t - a) / d);
export const E = (t: number, a: number, d: number) => ease(lin(t, a, d));
export const P = (t: number, a: number, d: number) => pop(lin(t, a, d));
export { ease };
export const fl = (n: number) => Math.round(n * 100) / 100;

/** A point on a curve from a to b that bows up by `lift`. */
export function arc(a: Pt, b: Pt, lift: number, u: number): Pt {
  const cx = (a[0] + b[0]) / 2;
  const cy = Math.min(a[1], b[1]) - lift;
  const v = 1 - u;
  return [
    v * v * a[0] + 2 * v * u * cx + u * u * b[0],
    v * v * a[1] + 2 * v * u * cy + u * u * b[1],
  ];
}

// ---------------------------------------------------------------- the DOM

type Attrs = Record<string, string | number | undefined>;

// Each element's attributes as last set, so one that hasn't changed isn't written again and the
// browser has nothing to repaint.
const seen = new WeakMap<Element, Map<string, string>>();

export function sa(n: Element, k: string, value: string | number) {
  const v = String(value);
  let c = seen.get(n);
  if (!c) {
    c = new Map();
    seen.set(n, c);
  }
  if (c.get(k) !== v) {
    c.set(k, v);
    n.setAttribute(k, v);
  }
}

export function st(n: Element, s: string) {
  if (n.textContent !== s) n.textContent = s;
}

export function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) sa(n, k, v);
  if (parent) parent.appendChild(n);
  return n;
}

export function txt(
  p: Element,
  x: number,
  y: number,
  s: string,
  cls = "",
  anchor?: "middle" | "end",
  size?: number,
) {
  const t = el("text", { x, y, class: cls || undefined, "text-anchor": anchor }, p);
  t.textContent = s;
  if (size) t.style.fontSize = `${size}px`;
  return t;
}

/** Shows a mark at an opacity, or takes it out of the drawing at 0. */
export function show(n: SVGElement, o: number) {
  const d = o <= 0.001 ? "none" : "";
  if (n.style.display !== d) n.style.display = d;
  if (!d) sa(n, "opacity", fl(clamp(o)));
}

export function at(n: Element, x: number, y: number, s = 1) {
  sa(n, "transform", `translate(${fl(x)} ${fl(y)})${s !== 1 ? ` scale(${fl(s)})` : ""}`);
}

// ---------------------------------------------------------------- people

export type Who = "nia" | "rosa" | "sam";

export const PEOPLE: Record<Who, { name: string; initial: string; color: string }> = {
  nia: { name: "Nia", initial: "N", color: "var(--nia)" },
  rosa: { name: "Rosa", initial: "R", color: "var(--rosa)" },
  sam: { name: "Sam", initial: "S", color: "var(--sam)" },
};

export function avatar(p: Element, x: number, y: number, r: number, who: Who) {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  el("circle", { r, style: `fill:${PEOPLE[who].color}` }, g);
  txt(g, 0, r * 0.36, PEOPLE[who].initial, "t-p t-b", "middle", r * 1.05);
  return g;
}

// ---------------------------------------------------------------- marks

export function folder(p: Element, x: number, y: number, cls = "fold") {
  return el("path", { class: cls, d: `M${x} ${y}h5.1l1.8 2h8.1v11h-15z` }, p);
}

export function doc(p: Element, x: number, y: number, cls = "doc") {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  el("path", { class: cls, d: "M0 0h7l3.5 3.5v10h-10.5z" }, g);
  el("path", { class: "line", d: "M7 0v3.5h3.5", style: "stroke-width:1" }, g);
  return g;
}

export function lock(p: Element, x: number, y: number) {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  const shackle = el(
    "path",
    {
      d: "M1.8 4.5v-1.7a2.2 2.2 0 0 1 4.4 0v1.7",
      fill: "none",
      style: "stroke:var(--ink);stroke-width:1.4",
    },
    g,
  );
  el("rect", { x: 0, y: 4.2, width: 8, height: 6.3, class: "ink" }, g);
  return { g, shackle };
}

/** The pass a group host hands an app, drawn as a key. */
export function key(p: Element) {
  const g = el("g", {}, p);
  el("circle", { cx: 4, cy: 4, r: 5.5, class: "sig", style: "stroke:#121211;stroke-width:1.2" }, g);
  el("circle", { cx: 4, cy: 4, r: 1.6, style: "fill:#121211" }, g);
  el(
    "path",
    {
      d: "M9.3 4h8.5v3.2M14.6 4v2.4",
      fill: "none",
      style: "stroke:#121211;stroke-width:1.8",
    },
    g,
  );
  return g;
}

/** A tick box, ticked or not. */
export function check(p: Element, x: number, y: number) {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  const box = el("rect", { x: -6.5, y: -6.5, width: 13, height: 13, class: "chip" }, g);
  const tick = el(
    "path",
    {
      d: "M-3.2 0.2l2.2 2.2 4.2-4.4",
      fill: "none",
      style: "stroke:var(--paper);stroke-width:1.8",
    },
    g,
  );
  return {
    g,
    set(on: boolean) {
      sa(box, "class", on ? "chip chip-on" : "chip");
      show(tick, on ? 1 : 0);
    },
  };
}

/** A server, standing on its base at (0, 0). */
export function server(p: Element, label: string | null, cls = "t-s") {
  const g = el("g", {}, p);
  el("rect", { x: -22, y: -38, width: 44, height: 38, class: "ink" }, g);
  for (const yy of [-27, -15]) {
    el("rect", { x: -14, y: yy, width: 20, height: 3, class: "paper" }, g);
    el("rect", { x: 9, y: yy - 0.5, width: 4, height: 4, class: "sig" }, g);
  }
  const text = label ? txt(g, 0, 14, label, `${cls} t-b`, "middle") : null;
  return { g, label: text };
}

// ---------------------------------------------------------------- windows

export interface Win {
  g: SVGGElement;
  /** Where its contents go, from the top left of the card. */
  c: SVGGElement;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The card's top edge. */
  top: number;
  /** The view of the sky under the bar, as it stands now, for the sky layer's clip. */
  clipNow: Rect | null;
  /** Slides in by dy and fades, from 0 to 1; a view of the sky opens like a cut in the paper. */
  set(u: number, dy?: number): void;
}

/**
 * A window with a bar across the top. `sky` is how tall a view of the sky is under the bar; the
 * rest is a card.
 */
export function win(
  p: Element,
  o: {
    x: number;
    y: number;
    w: number;
    h: number;
    bar?: number;
    sky?: number;
    title?: string;
    who?: Who;
    right?: string;
    small?: boolean;
    /** The bar's color, where an app wants its own: teal or signal yellow. */
    tone?: "teal" | "sig";
  },
): Win {
  const { x, y, w, h } = o;
  const bar = o.bar ?? 24;
  const sky = o.sky ?? 0;
  const g = el("g", o.tone ? { class: `tone-${o.tone}` } : {}, p);
  const top = y + bar + sky;
  if (top < y + h) el("rect", { x, y: top, width: w, height: y + h - top, class: "win" }, g);
  if (bar) {
    el("rect", { x, y, width: w, height: bar, class: "bar" }, g);
    if (o.small) {
      if (o.who) avatar(g, x + 11, y + bar / 2, 6.5, o.who);
      if (o.title)
        txt(g, x + (o.who ? 22 : 10), y + bar / 2 + 3.4, o.title, "bar-t", undefined, 9.5);
    } else {
      for (let i = 0; i < 3; i++)
        el(
          "rect",
          { x: x + 9 + i * 9, y: y + bar / 2 - 2.5, width: 5, height: 5, class: "bar-dot" },
          g,
        );
      if (o.who) avatar(g, x + 48, y + bar / 2, 7, o.who);
      if (o.title) txt(g, x + (o.who ? 60 : 44), y + bar / 2 + 3.8, o.title, "bar-t");
      if (o.right) txt(g, x + w - 10, y + bar / 2 + 3.6, o.right, "bar-t bar-r", "end");
    }
  }
  el("rect", { x, y, width: w, height: h, class: "win-edge" }, g);
  const c = el("g", { transform: `translate(${x} ${top})` }, g);
  const clip = sky ? { x, y: y + bar, w, h: sky } : null;
  const W: Win = {
    g,
    c,
    x,
    y,
    w,
    h,
    top,
    clipNow: clip,
    set(u, dy = 18) {
      at(g, 0, (1 - u) * dy);
      show(g, u);
      if (clip) W.clipNow = { x: clip.x, y: clip.y + (1 - u) * dy, w: clip.w, h: clip.h * u };
    },
  };
  return W;
}

export interface Row {
  g: SVGGElement;
  /** The highlight behind it. */
  hi: SVGRectElement;
  t: SVGTextElement;
}

/** A file browser's row: a folder or a file, its name, and a note at the right. */
export function row(
  p: Element,
  x: number,
  y: number,
  w: number,
  kind: "fold" | "doc",
  name: string,
  note: string,
  cls = "",
  size?: number,
): Row {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  const hi = el(
    "rect",
    { x: -6, y: -13, width: w + 12, height: 22, class: "row-hi", opacity: 0 },
    g,
  );
  if (kind === "fold") folder(g, 0, -9.5, cls || "fold-g");
  else doc(g, 2, -10.5, cls || "doc");
  const t = txt(g, 22, 0, name, kind === "fold" ? "t-b" : "", undefined, size);
  if (note) txt(g, w, 0, note, "t-s", "end");
  return { g, hi, t };
}

/** A label in a box: the space tag, a role, a part of the cloud. */
export function tag(
  p: Element,
  x: number,
  y: number,
  w: number,
  h: number,
  words: string,
  cls: string,
  size: number,
) {
  const g = el("g", { transform: `translate(${x} ${y})` }, p);
  const box = el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, class: cls }, g);
  const t = txt(g, 0, size * 0.36, words, "t-b", "middle", size);
  return { g, box, t };
}
