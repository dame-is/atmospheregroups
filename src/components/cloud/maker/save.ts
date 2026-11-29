// Saving a cloud from the cloud maker, as a picture of it standing still: an
// SVG, and a PNG made from that SVG. Both are the cloud alone, with nothing
// behind it, and its account a hole through it.
//
// Standing still, a cloud's plumes cross where they should, so each sheet is
// drawn as one outline here, the way the site's still clouds are
// (src/components/cloud/Cloud.tsx), not as the discs the moving one is made of
// (engine.ts). That leaves a file with one path a sheet, easy to take apart in
// a drawing app.

import { arcsOf } from "@/components/directions/liftoff/clouds";
import { boxOf, type Look, ringOf, shapeOf } from "./engine";

const TAU = Math.PI * 2;
// How many px one unit of a shape is in the file. A cloud is two to three
// units wide.
const UNIT = 240;
const PAD = 12;

const n = (v: number) => Number(v.toFixed(2));

/** The cloud as an SVG file's text, and how big it is. */
export function svgOf(look: Look): { text: string; width: number; height: number } {
  const { lobes, sheets } = shapeOf(look);
  const { width, mid, hh } = boxOf(lobes);
  const w = width * UNIT;
  const h = hh * 2 * UNIT;
  // The outline round the cloud's middle across and its base, in px.
  const arcs = arcsOf(
    lobes.map((l) => ({ x: (l.x - mid) * UNIT, y: -l.r * l.lift * UNIT, r: l.r * UNIT })),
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
  const box = { x: -w / 2 - PAD, y: -h - PAD, w: w + 2 * PAD, h: h + 2 * PAD };
  const view = `${n(box.x)} ${n(box.y)} ${n(box.w)} ${n(box.h)}`;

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
    defs +=
      `<mask id="cloud-account" maskUnits="userSpaceOnUse" x="${n(box.x)}" y="${n(box.y)}" width="${n(box.w)}" height="${n(box.h)}">` +
      `<rect x="${n(box.x)}" y="${n(box.y)}" width="${n(box.w)}" height="${n(box.h)}" fill="#fff"/>` +
      `<circle cx="${x}" cy="${y}" r="${n(ring)}" fill="none" stroke="#000" stroke-width="${n(Math.max(1, ring * 0.11))}"/>` +
      `<circle cx="${x}" cy="${y}" r="${n(ring * 0.51)}" fill="#000"/></mask>`;
    hole = ' mask="url(#cloud-account)"';
  }
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${n(box.w)}" height="${n(box.h)}">` +
    `<defs>${defs}</defs><g${hole}><path d="${back}" fill="${look.colors[0]}"/>` +
    `<g clip-path="url(#cloud-back)">${inside}</g></g></svg>`;
  return { text, width: box.w, height: box.h };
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

export function saveSvg(look: Look, name: string) {
  hand(new Blob([svgOf(look).text], { type: "image/svg+xml" }), `${name}.svg`);
}

/** The same picture as a PNG, `scale` times the SVG's own size. */
export async function savePng(look: Look, name: string, scale = 2) {
  const { text, width, height } = svgOf(look);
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
