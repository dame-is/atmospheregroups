// Writes public/night-stars.svg, the tile of stars that repeats in the night sky (--night-stars in
// src/app/globals.css). The seed is fixed, so the file changes only when the numbers here do.
// Run it with `node scripts/stars.mjs`.

import { writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1200;
const H = 1100;
const STARS = 200;
const BRIGHT = 7;
const RADIUS = [0.5, 1.45];
const ALPHA = [0.26, 0.8];
const PAPER = "#f1eee6";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const next = rng(41);
const n = (v) => Number(v.toFixed(2));
let dots = "";
for (let i = 0; i < STARS; i++) {
  const x = n(next() * W);
  const y = n(next() * H);
  // Skewed toward the low end, so most stars are small and faint.
  const k = next() ** 2.2;
  const r = n(RADIUS[0] + (RADIUS[1] - RADIUS[0]) * k);
  const a = n(ALPHA[0] + (ALPHA[1] - ALPHA[0]) * (0.3 * next() + 0.7 * k));
  dots += `<circle cx="${x}" cy="${y}" r="${r}" fill-opacity="${a}"/>`;
}
// A few brighter stars, each with a soft ring round it.
for (let i = 0; i < BRIGHT; i++) {
  const x = n(next() * W);
  const y = n(next() * H);
  dots += `<circle cx="${x}" cy="${y}" r="3.2" fill-opacity="0.08"/>`;
  dots += `<circle cx="${x}" cy="${y}" r="1.5" fill-opacity="0.85"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>Stars</title><g fill="${PAPER}">${dots}</g></svg>\n`;
const out = join(import.meta.dirname, "..", "public", "night-stars.svg");
writeFileSync(out, svg);
console.log(`wrote ${out} (${svg.length} bytes)`);
