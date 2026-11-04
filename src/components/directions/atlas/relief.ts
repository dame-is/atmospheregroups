// Relief shading for the Atlas map, as a small PNG made at build time: light
// from the north west, shadows on the far slopes, a little light on the near
// ones. Served as a static file next to the page and laid under the contours.

import { deflateSync } from "node:zlib";
import { H, W } from "./geo";
import { elevation, SEA } from "./terrain";

const RW = 660;
const RH = Math.round((RW * H) / W);

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

export function reliefPng(): Uint8Array<ArrayBuffer> {
  const step = W / RW;
  const e = new Float64Array((RW + 2) * (RH + 2));
  for (let j = 0; j < RH + 2; j++) {
    for (let i = 0; i < RW + 2; i++)
      e[j * (RW + 2) + i] = elevation((i - 0.5) * step, (j - 0.5) * step);
  }
  // A soft blur first, so the shading shows landforms rather than noise.
  const blurred = new Float64Array(e.length);
  const R = 3;
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? e : blurred;
    const dst = pass === 0 ? new Float64Array(e.length) : e;
    for (let j = 0; j < RH + 2; j++) {
      for (let i = 0; i < RW + 2; i++) {
        let sum = 0;
        let n = 0;
        for (let k = -R; k <= R; k++) {
          const ii = pass === 0 ? i + k : i;
          const jj = pass === 0 ? j : j + k;
          if (ii < 0 || jj < 0 || ii >= RW + 2 || jj >= RH + 2) continue;
          sum += src[jj * (RW + 2) + ii];
          n++;
        }
        dst[j * (RW + 2) + i] = sum / n;
      }
    }
    if (pass === 0) blurred.set(dst);
  }
  const at = (i: number, j: number) => e[(j + 1) * (RW + 2) + i + 1];

  const exaggerate = 520; // map units of height per unit of elevation
  const alt = (42 * Math.PI) / 180;
  const lx = -Math.cos(alt) * Math.SQRT1_2;
  const ly = -Math.cos(alt) * Math.SQRT1_2;
  const lz = Math.sin(alt);

  const stride = RW * 4 + 1;
  const raw = new Uint8Array(stride * RH);
  for (let j = 0; j < RH; j++) {
    const row = j * stride;
    raw[row] = 1; // the Sub filter
    let pr = 0;
    let pg = 0;
    let pb = 0;
    let pa = 0;
    for (let i = 0; i < RW; i++) {
      const h = at(i, j);
      const dx = ((at(i + 1, j) - at(i - 1, j)) * exaggerate) / (2 * step);
      const dy = ((at(i, j + 1) - at(i, j - 1)) * exaggerate) / (2 * step);
      const len = Math.hypot(dx, dy, 1);
      const shade = (-dx * lx - dy * ly + lz) / len - lz;
      const land = Math.min(1, Math.max(0, (h - SEA + 0.006) / 0.03));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      if (shade < 0) {
        r = 38;
        g = 58;
        b = 92;
        a = Math.min(0.24, -shade * 0.66);
      } else {
        r = 255;
        g = 250;
        b = 232;
        a = Math.min(0.32, shade * 1.3);
      }
      a = Math.round(a * land * 255);
      const o = row + 1 + i * 4;
      raw[o] = (r - pr) & 0xff;
      raw[o + 1] = (g - pg) & 0xff;
      raw[o + 2] = (b - pb) & 0xff;
      raw[o + 3] = (a - pa) & 0xff;
      pr = r;
      pg = g;
      pb = b;
      pa = a;
    }
  }

  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, RW);
  v.setUint32(4, RH);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", new Uint8Array(deflateSync(raw, { level: 9 }))),
    chunk("IEND", new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}
