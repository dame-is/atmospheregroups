// How the share pictures' words fit their space (src/components/share/).
// The renderer can't be asked how wide a line came out, so each line is
// measured here first, from each character's width in the picture's fonts
// (assets/share/widths.json, made by scripts/share-fonts.py), and then set on
// its own, so what's drawn is what was measured. When a line can't fit, the
// build stops and says which, rather than draw a picture with words cut off.

import metrics from "../../../assets/share/metrics.json";
import widths from "../../../assets/share/widths.json";

// How big every picture is, in px.
export const SIZE = { width: 1200, height: 630 };

// The pictures' fonts, each Roboto Flex fixed at one setting.
export type Face = keyof typeof widths;

/** How wide `text` is in `face`, in em. `track` is the letter spacing, in em. */
export function measure(face: Face, text: string, track = 0): number {
  const table: Record<string, number> = widths[face];
  let w = 0;
  let count = 0;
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
    count++;
  }
  return w + track * Math.max(0, count - 1);
}

// Lines of `text` at `size` px, broken between words to keep within `max` px.
function wrap(face: Face, text: string, size: number, max: number, track = 0): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(face, next, track) * size > max) {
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
  /** Letter spacing, in em. */
  track?: number;
  /**
   * Measure the height from the top of the first line's capitals to the last
   * line's baseline, where the letters are, rather than by whole lines: for
   * big type set close, whose lines are shorter than its letters.
   */
  tight?: boolean;
  /** Break the lines as evenly as they go, so none is left a word long. */
  even?: boolean;
}

export interface Fitted {
  size: number;
  lines: string[];
  /** The widest line, in px. */
  width: number;
}

function tryFit(face: Face, text: string, box: Box): Fitted | undefined {
  const widest = (lines: string[], size: number) =>
    Math.max(...lines.map((l) => measure(face, l, box.track) * size));
  for (let size = box.most; size >= box.least; size--) {
    let lines = wrap(face, text, size, box.w, box.track);
    const tall = box.tight
      ? ((lines.length - 1) * box.lead + metrics[face].cap) * size
      : lines.length * size * box.lead;
    const fits = widest(lines, size) <= box.w && tall <= box.h && lines.length <= (box.lines ?? 9);
    if (!fits) continue;
    if (box.even && lines.length > 1) {
      // The narrowest measure that still breaks into as many lines.
      let narrow = widest(lines, size) / 2;
      let wide = box.w;
      while (wide - narrow > 2) {
        const mid = (narrow + wide) / 2;
        const tried = wrap(face, text, size, mid, box.track);
        if (tried.length <= lines.length && widest(tried, size) <= mid) wide = mid;
        else narrow = mid;
      }
      const evened = wrap(face, text, size, wide, box.track);
      if (evened.length === lines.length && widest(evened, size) <= box.w) lines = evened;
    }
    return { size, lines, width: widest(lines, size) };
  }
  return undefined;
}

// The largest size at which `text` fits its box, and the lines it breaks
// into there.
export function fit(face: Face, text: string, box: Box): Fitted {
  const fitted = tryFit(face, text, box);
  if (fitted) return fitted;
  throw new Error(
    `A share picture can't fit "${text}" in ${box.w} by ${box.h} px, even at ${box.least}px. ` +
      "Shorten it, or change the picture's layout (src/components/share/).",
  );
}

// The same, for words that may run long, like a schema's description: when
// all of it can't fit, its sentences are dropped from the end until what's
// left does, and if even the first can't, that one is cut at a word, with an
// ellipsis.
export function fitSome(face: Face, text: string, box: Box): Fitted {
  const sentences = text.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g)?.map((s) => s.trim()) ?? [text];
  for (let n = sentences.length; n >= 1; n--) {
    const fitted = tryFit(face, sentences.slice(0, n).join(" "), box);
    if (fitted) return fitted;
  }
  const words = sentences[0].split(/\s+/);
  for (let n = words.length - 1; n >= 1; n--) {
    const cut = `${words
      .slice(0, n)
      .join(" ")
      .replace(/[,;:(]$/, "")}…`;
    const fitted = tryFit(face, cut, box);
    if (fitted) return fitted;
  }
  throw new Error(
    `A share picture can't fit any of "${text}" in ${box.w} by ${box.h} px. ` +
      "Change the picture's layout (src/components/share/).",
  );
}

// Where a line's letters stand in its height. The renderer centers the font's
// own rise and fall in the line, so a line `size` px big and `lead` tall has
// its baseline this far down from its top, in px.
export function baseline(face: Face, size: number, lead: number): number {
  const m = metrics[face];
  return ((lead - (m.ascent + m.descent)) / 2 + m.ascent) * size;
}

/** How tall `face`'s capitals stand at `size`, in px. */
export function capHeight(face: Face, size: number): number {
  return metrics[face].cap * size;
}
