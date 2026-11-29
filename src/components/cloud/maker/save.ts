// Saving a cloud from the cloud maker, as a picture of it standing still: an
// SVG, and a PNG made from that SVG. Either the cloud alone, with nothing
// behind it, or the whole picture as the stage has it: the ground, the grid's
// rules and the strip of field if they're on, and the cloud where it stands.
// Its account is a hole through it both ways, so what's behind shows there.
//
// Standing still, a cloud's plumes cross where they should, so each sheet is
// drawn as one outline here, the way the site's still clouds are
// (src/components/cloud/Cloud.tsx), not as the discs the moving one is made of
// (engine.ts). That leaves a file with one path a sheet, easy to take apart in
// a drawing app.

import { arcsOf } from "@/components/directions/liftoff/clouds";
import { boxOf, type Look, placeOf, ringOf, shapeOf } from "./engine";

/** What's behind the cloud in a picture of the whole stage. */
export interface Scene {
  ground: string;
  /** The strip along the bottom, if the ground has one. */
  strip: string | null;
  /** The grid's rules, if they're on: their color and how strong they are. */
  rules: { color: string; strength: number } | null;
  /** How many columns the rules mark off: as many as the stage has. */
  columns: number;
}

const TAU = Math.PI * 2;
// How many px one unit of a shape is in a file of the cloud alone. A cloud
// is two to three units wide.
const UNIT = 240;
const PAD = 12;
// A picture of the whole stage: its size, square as the stage is, how much
// of its height the strip takes, as on the stage (maker.module.css), and how
// thick a rule is.
const PICTURE = { w: 1600, h: 1600, strip: 0.13, rule: 2 };

const n = (v: number) => Number(v.toFixed(2));

interface Saved {
  text: string;
  width: number;
  height: number;
}

// The cloud, drawn round the middle of its base, `unit` px to one unit of its
// shape: what goes in <defs>, the cloud itself, and how wide and tall it is.
function cloudOf(look: Look, unit: number) {
  const { lobes, sheets } = shapeOf(look);
  const { width, mid, hh } = boxOf(lobes);
  const w = width * unit;
  const h = hh * 2 * unit;
  const arcs = arcsOf(
    lobes.map((l) => ({ x: (l.x - mid) * unit, y: -l.r * l.lift * unit, r: l.r * unit })),
  );
  // A sheet's outline: the cloud's, shrunk by `k` toward its base and moved
  // `dx` across.
  const path = (k: number, dx: number) => {
    let d = `M${n(arcs[0].x * k + dx)} 0`;
    for (const q of arcs) {
      const x = q.x * k + dx;
      const y = q.y * k;
      const r = q.r * k;
      const sweep = (q.a1 <= q.a0 ? q.a1 + TAU : q.a1) - q.a0;
      d += `L${n(x + r * Math.cos(q.a0))} ${n(y + r * Math.sin(q.a0))}`;
      d += `A${n(r)} ${n(r)} 0 ${sweep > Math.PI ? 1 : 0} 1 ${n(x + r * Math.cos(q.a1))} ${n(y + r * Math.sin(q.a1))}`;
    }
    return `${d}Z`;
  };

  const layers = Math.min(look.layers, look.colors.length);
  const back = path(1, 0);
  const front = sheets[layers - 1];
  let inside = "";
  for (let i = 1; i < layers; i++) {
    inside += `<path d="${path(sheets[i].k, sheets[i].dx * w)}" fill="${look.colors[i]}"/>`;
  }
  let defs = `<clipPath id="cloud-back"><path d="${back}"/></clipPath>`;
  let hole = "";
  if (look.dot) {
    const x = n(front.dx * w);
    const y = n(-front.k * (h / 2));
    const ring = ringOf(w, h * front.k);
    const box = `x="${n(-w / 2 - PAD)}" y="${n(-h - PAD)}" width="${n(w + 2 * PAD)}" height="${n(h + 2 * PAD)}"`;
    defs +=
      `<mask id="cloud-account" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/>` +
      `<circle cx="${x}" cy="${y}" r="${n(ring)}" fill="none" stroke="#000" stroke-width="${n(Math.max(1, ring * 0.11))}"/>` +
      `<circle cx="${x}" cy="${y}" r="${n(ring * 0.51)}" fill="#000"/></mask>`;
    hole = ' mask="url(#cloud-account)"';
  }
  const body =
    `<g${hole}><path d="${back}" fill="${look.colors[0]}"/>` +
    `<g clip-path="url(#cloud-back)">${inside}</g></g>`;
  return { defs, body, w, h };
}

/** The cloud alone as an SVG file's text, and how big it is. */
export function svgOf(look: Look): Saved {
  const { defs, body, w, h } = cloudOf(look, UNIT);
  const box = { x: -w / 2 - PAD, y: -h - PAD, w: w + 2 * PAD, h: h + 2 * PAD };
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(box.x)} ${n(box.y)} ${n(box.w)} ${n(box.h)}" width="${n(box.w)}" height="${n(box.h)}">` +
    `<defs>${defs}</defs>${body}</svg>`;
  return { text, width: box.w, height: box.h };
}

/** The whole picture, the cloud where it stands on what's behind it. */
export function pictureOf(look: Look, scene: Scene): Saved {
  const { w: W, h: H } = PICTURE;
  const { lobes } = shapeOf(look);
  const { width, hh } = boxOf(lobes);
  const { unit, middle } = placeOf(width, hh, look.size, W, H);
  const { defs, body } = cloudOf(look, unit);
  let behind = `<rect width="${W}" height="${H}" fill="${scene.ground}"/>`;
  if (scene.strip) {
    const top = n(H * (1 - PICTURE.strip));
    behind += `<rect y="${top}" width="${W}" height="${n(H - top)}" fill="${scene.strip}"/>`;
  }
  if (scene.rules) {
    let d = "";
    const columns = Math.max(1, Math.round(scene.columns));
    for (let i = 1; i < columns; i++) d += `M${n((i * W) / columns)} 0V${H}`;
    behind += `<path d="${d}" fill="none" stroke="${scene.rules.color}" stroke-opacity="${scene.rules.strength}" stroke-width="${PICTURE.rule}"/>`;
  }
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<defs>${defs}</defs>${behind}` +
    `<g transform="translate(${W / 2} ${n(middle + hh * unit)})">${body}</g></svg>`;
  return { text, width: W, height: H };
}

// Hands the reader a file, as a click on a link to it would.
function hand(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The cloud alone, or with `scene` the whole picture.
const savedOf = (look: Look, scene: Scene | null) => (scene ? pictureOf(look, scene) : svgOf(look));

export function saveSvg(look: Look, scene: Scene | null, name: string) {
  hand(new Blob([savedOf(look, scene).text], { type: "image/svg+xml" }), `${name}.svg`);
}

/** The same picture as a PNG: the cloud alone at twice the SVG's size, the
 *  whole picture at one and a half times. */
export async function savePng(look: Look, scene: Scene | null, name: string) {
  const { text, width, height } = savedOf(look, scene);
  const scale = scene ? 1.5 : 2;
  const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
  try {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const c = canvas.getContext("2d");
    if (!c) return;
    c.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (blob) hand(blob, `${name}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
