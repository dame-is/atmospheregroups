// Saving a cloud from the cloud maker, as a picture of it standing still: an
// SVG, and a PNG made from that SVG. Either the cloud alone, with nothing
// behind it, or the whole picture as the stage has it: the ground, the grid's
// rules and the strip of field if they're on, the clouds in the distance, and
// the cloud where it stands. An account is a hole through its cloud both
// ways, so what's behind shows there.
//
// Standing still, a cloud's plumes cross where they should, so each sheet is
// drawn as one outline here, the way the site's still clouds are
// (src/components/cloud/Cloud.tsx), not as the discs the moving one is made of
// (engine.ts). That leaves a file with one path a sheet, easy to take apart in
// a drawing app.

import { arcsOf, type Lobe, type Sheet } from "@/components/directions/liftoff/clouds";
import { boxOf, frameOf, type Look, placeOf, ringOf, shapeOf, type View } from "./engine";
import type { FarStill } from "./far";
import { STRIP } from "./palette";

/** What's behind the cloud in a picture of the whole stage. */
export interface Scene {
  ground: string;
  /** The strip along the bottom, if the ground has one. */
  strip: string | null;
  /** The grid's rules, if they're on: their color and how strong they are. */
  rules: { color: string; strength: number } | null;
  /** How many columns the rules mark off: as many as the stage has. */
  columns: number;
  /** The clouds in the distance as they stand, the furthest first, and the
   *  width of the stage they're measured on. */
  far: { width: number; clouds: FarStill[] };
  /** How the picture is framed: zoomed in, and moved in the frame. */
  view: View;
}

const TAU = Math.PI * 2;
// How many px one unit of a shape is in a file of the cloud alone. A cloud
// is two to three units wide.
const UNIT = 240;
const PAD = 12;
// A picture of the whole stage: its size, square as the stage is, and how
// thick a rule is.
const PICTURE = { w: 1600, h: 1600, rule: 2 };

const n = (v: number) => Number(v.toFixed(2));

interface Saved {
  text: string;
  width: number;
  height: number;
}

// A cloud to draw: its plumes, its sheets, back to front, each one's color,
// and whether it has its account's dot.
interface Drawn {
  lobes: readonly Lobe[];
  sheets: readonly Sheet[];
  colors: readonly string[];
  dot: boolean;
}

// The hole an account makes, round a point: the dot, and the line round it.
const holeOf = (x: number, y: number, ring: number) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(ring)}" fill="none" stroke="#000" stroke-width="${n(Math.max(1, ring * 0.11))}"/>` +
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(ring * 0.51)}" fill="#000"/>`;

// A cloud drawn round the middle of its base, `unit` px to one unit of its
// shape: what goes in <defs> (named by `id`), the cloud itself, how wide and
// tall it is, and where its account is and how big the ring round it, if it
// has one. Whoever draws it cuts the hole.
function drawn(cloud: Drawn, unit: number, id: string) {
  const { width, mid, hh } = boxOf(cloud.lobes);
  const w = width * unit;
  const h = hh * 2 * unit;
  const arcs = arcsOf(
    cloud.lobes.map((l) => ({ x: (l.x - mid) * unit, y: -l.r * l.lift * unit, r: l.r * unit })),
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

  const layers = Math.min(cloud.sheets.length, cloud.colors.length);
  const back = path(1, 0);
  const front = cloud.sheets[layers - 1];
  let inside = "";
  for (let i = 1; i < layers; i++) {
    inside += `<path d="${path(cloud.sheets[i].k, cloud.sheets[i].dx * w)}" fill="${cloud.colors[i]}"/>`;
  }
  return {
    defs: `<clipPath id="${id}"><path d="${back}"/></clipPath>`,
    body: `<path d="${back}" fill="${cloud.colors[0]}"/><g clip-path="url(#${id})">${inside}</g>`,
    w,
    h,
    account: cloud.dot
      ? { x: front.dx * w, y: -front.k * (h / 2), ring: ringOf(w, h * front.k) }
      : null,
  };
}

// The cloud being made, as something to draw: the sheets it has, of its six.
function made(look: Look): Drawn {
  const { lobes, sheets } = shapeOf(look);
  const layers = Math.min(look.layers, look.colors.length);
  return { lobes, sheets: sheets.slice(0, layers), colors: look.colors, dot: look.dot };
}

// A mask that cuts holes, named by `id`, over a box.
function maskOf(id: string, box: { x: number; y: number; w: number; h: number }, holes: string) {
  const at = `x="${n(box.x)}" y="${n(box.y)}" width="${n(box.w)}" height="${n(box.h)}"`;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" ${at}><rect ${at} fill="#fff"/>${holes}</mask>`;
}

/** The cloud alone as an SVG file's text, and how big it is. */
export function svgOf(look: Look): Saved {
  const { defs, body, w, h, account } = drawn(made(look), UNIT, "cloud-back");
  const box = { x: -w / 2 - PAD, y: -h - PAD, w: w + 2 * PAD, h: h + 2 * PAD };
  const hole = account
    ? maskOf("cloud-account", box, holeOf(account.x, account.y, account.ring))
    : "";
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(box.x)} ${n(box.y)} ${n(box.w)} ${n(box.h)}" width="${n(box.w)}" height="${n(box.h)}">` +
    `<defs>${defs}${hole}</defs><g${hole ? ' mask="url(#cloud-account)"' : ""}>${body}</g></svg>`;
  return { text, width: box.w, height: box.h };
}

/** The whole picture, the cloud where it stands on what's behind it. */
export function pictureOf(look: Look, scene: Scene): Saved {
  const { w: W, h: H } = PICTURE;
  // The ground and the rules fill the frame. Everything else is the picture,
  // put where the frame has it. What can show of the picture is never more
  // than a frame's width past its sides, so the strip and the holes' masks
  // are made to reach that far.
  const { z, dx, dy } = frameOf(scene.view, W, H);
  const reach = { x: -W, y: -H, w: 3 * W, h: 3 * H };
  let defs = "";
  const behind = `<rect width="${W}" height="${H}" fill="${scene.ground}"/>`;
  let rules = "";
  if (scene.rules) {
    let d = "";
    const columns = Math.max(1, Math.round(scene.columns));
    for (let i = 1; i < columns; i++) d += `M${n((i * W) / columns)} 0V${H}`;
    rules = `<path d="${d}" fill="none" stroke="${scene.rules.color}" stroke-opacity="${scene.rules.strength}" stroke-width="${PICTURE.rule}"/>`;
  }
  let picture = "";
  if (scene.strip) {
    const top = n(H * (1 - STRIP));
    picture += `<rect x="${reach.x}" y="${top}" width="${reach.w}" height="${n(reach.y + reach.h - top)}" fill="${scene.strip}"/>`;
  }

  // The clouds in the distance, the furthest first, scaled from the stage to
  // the picture. Their accounts are holes through all of them, as on the stage.
  let far = "";
  if (scene.far.clouds.length && scene.far.width > 0) {
    const f = W / scene.far.width;
    let clouds = "";
    let holes = "";
    scene.far.clouds.forEach((cloud, i) => {
      const sheets = [{ k: 1, dx: 0 }, ...cloud.sheets];
      const one = drawn({ ...cloud, sheets }, cloud.unit * f, `far-back-${i}`);
      const x = cloud.x * f;
      const y = cloud.y * f;
      defs += one.defs;
      clouds += `<g transform="translate(${n(x)} ${n(y)})">${one.body}</g>`;
      if (one.account) holes += holeOf(x + one.account.x, y + one.account.y, one.account.ring);
    });
    if (holes) defs += maskOf("far-accounts", reach, holes);
    far = `<g${holes ? ' mask="url(#far-accounts)"' : ""}>${clouds}</g>`;
  }

  const cloud = made(look);
  const { width, hh } = boxOf(cloud.lobes);
  const { unit, middle } = placeOf(width, hh, look.size, W, H);
  const one = drawn(cloud, unit, "cloud-back");
  const x = W / 2;
  const y = middle + hh * unit;
  defs += one.defs;
  let hole = "";
  if (one.account) {
    defs += maskOf(
      "cloud-account",
      reach,
      holeOf(x + one.account.x, y + one.account.y, one.account.ring),
    );
    hole = ' mask="url(#cloud-account)"';
  }
  // The strip is under the rules, as on the stage, and the clouds over them.
  const put = `transform="translate(${n(dx)} ${n(dy)}) scale(${n(z)})"`;
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<defs>${defs}</defs>${behind}<g ${put}>${picture}</g>${rules}` +
    `<g ${put}>${far}<g${hole}><g transform="translate(${n(x)} ${n(y)})">${one.body}</g></g></g></svg>`;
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
