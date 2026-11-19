// The works-with badge (/docs/build/badge/): the SVG files in public/badge/,
// drawn by scripts/badge.py, and the HTML an app's site uses to show one.
// Read at build time only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "./site";

export interface Badge {
  /** Where it's served, under the site's address. */
  path: string;
  /** What it says, which is also its alt text. */
  label: string;
  /** What it's for, in a few words. */
  use: string;
  width: number;
  height: number;
}

const BADGES = [
  { file: "badge.svg", use: "On a light background" },
  { file: "badge-dark.svg", use: "On a dark background" },
  { file: "badge-short.svg", use: "Short, on a light background" },
  { file: "badge-short-dark.svg", use: "Short, on a dark background" },
];

const DIR = join(process.cwd(), "public", "badge");

// Each file's size and words, from the file itself. The long badges spell out
// the site's name, so the build stops if they spell an old one.
export function badges(): Badge[] {
  return BADGES.map(({ file, use }) => {
    const svg = readFileSync(join(DIR, file), "utf8");
    const width = Number(svg.match(/<svg[^>]* width="(\d+)"/)?.[1]);
    const height = Number(svg.match(/<svg[^>]* height="(\d+)"/)?.[1]);
    const label = svg.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
    if (!width || !height || !label) throw new Error(`public/badge/${file} has no size or title`);
    if (!file.includes("short") && label !== `Works with ${site.name}`) {
      throw new Error(
        `public/badge/${file} says "${label}", not the site's name. Draw it again: python3 scripts/badge.py`,
      );
    }
    return { path: `/badge/${file}`, label, use, width, height };
  });
}

// The HTML for an app's site: the badge, linked to the page that says what it
// means, both at the site's own address.
export function badgeHtml(badge: Badge): string {
  return `<a href="${site.url}/docs/build/badge/"><img src="${site.url}${badge.path}" width="${badge.width}" height="${badge.height}" alt="${badge.label}"></a>`;
}
