// What the share picture says (src/app/share.png/route.tsx), and how its
// words fit their space. Each is read from the copy it repeats, so the
// picture can't fall out of step with the site: the name (site.ts), the
// landing page's headline once the group is set free (Orbit's second
// chapter, in orbit/data.ts) and the line under the name in the foot
// (site.about). The alt text is made from the same three.

import { CHAPTERS } from "@/components/directions/orbit/data";
import { site } from "@/lib/site";
import widths from "../../assets/share/widths.json";

export const SHARE = {
  name: site.name,
  headline: CHAPTERS[1].title,
  line: site.about,
};

const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

export const SHARE_ALT = [SHARE.name, SHARE.headline, SHARE.line].map(sentence).join(" ");

// Where it's served, and how big it is.
export const SHARE_URL = "/share.png";
export const SHARE_SIZE = { width: 1200, height: 630 };

// The picture's three fonts, each Roboto Flex fixed at one setting
// (scripts/share-fonts.py), and each character's width in it, in em.
export type Face = keyof typeof widths;

function measure(face: Face, text: string): number {
  const table: Record<string, number> = widths[face];
  let w = 0;
  for (const ch of text) {
    const em = table[ch];
    if (em === undefined) {
      const code = ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0");
      throw new Error(
        `The share picture's ${face} font has no "${ch}" (U+${code}), in "${text}". ` +
          "Use another character, or add it to the fonts (scripts/share-fonts.py).",
      );
    }
    w += em;
  }
  return w;
}

// Lines of `text` at `size` px, broken between words to keep within `max` px.
function wrap(face: Face, text: string, size: number, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(face, next) * size > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export interface Box {
  /** The space, in px. */
  w: number;
  h: number;
  /** The sizes to try, largest first, in px. */
  most: number;
  least: number;
  /** Line height, as a multiple of the size. */
  lead: number;
  /** At most this many lines. */
  lines?: number;
}

// The largest size at which `text` fits its box, and the lines it breaks
// into there. The picture sets each line on its own, so what it draws is
// what was measured. When nothing fits, the build stops and says so, rather
// than draw a picture with words cut off.
export function fit(face: Face, text: string, box: Box) {
  for (let size = box.most; size >= box.least; size--) {
    const lines = wrap(face, text, size, box.w);
    const widest = Math.max(...lines.map((l) => measure(face, l) * size));
    const fits =
      widest <= box.w &&
      lines.length * size * box.lead <= box.h &&
      lines.length <= (box.lines ?? 9);
    if (fits) return { size, lines };
  }
  throw new Error(
    `The share picture can't fit "${text}" in ${box.w} by ${box.h} px, even at ${box.least}px. ` +
      "Shorten it, or change the picture's layout (src/app/share.png/route.tsx).",
  );
}
