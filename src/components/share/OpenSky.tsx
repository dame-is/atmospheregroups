import type { Card } from "@/lib/share/cards";
import { capHeight, fit, fitSome, measure } from "@/lib/share/fit";
import { site } from "@/lib/site";
import {
  Brand,
  Cloud,
  cloudHeight,
  cloudsIn,
  DAY,
  FONT,
  GROUPS,
  H,
  Lines,
  mix,
  type Rect,
  SIDE,
  standOn,
  W,
} from "./parts";

// Open sky: the landing page once the group is set free. Sky above and the
// field below, the groups out in their own colors, and the page's title in
// the giant paper-white letters that stand on the horizon there, their tails
// in the grass. What the page is goes in the field under it.

const { paper, sky, field } = DAY;
const WIDE = W - 2 * SIDE;
// Where the name and the mark end, and the sky is free for the groups.
const HEAD = 104;

// One cloud in a sky laid out by hand: which of the groups it is, how wide
// it's drawn, where its left edge is and where its flat base stands, in px.
// `far` is how far off it is, 0 to 1: a far one is drawn pale, in the sky's
// own color, as the landing page draws the groups behind the ones it's about.
interface Placed {
  g: number;
  w: number;
  x: number;
  base: number;
  far?: number;
}

// The landing page's sky, several ways, for Dame to pick from (2026-11-30):
// the row it has felt slightly off. The giant word's capital reaches higher
// than its small letters, so the sky is deeper to the right of it, and the
// others use that room. Each is drawn back to front. `row` is the sky as it
// is, the groups side by side over the word, placed by cloudsIn like any
// other page's. Once one is picked, HOME_SKY names it and the rest can go.
export const SKIES: Record<string, Placed[] | null> = {
  row: null,
  scattered: [
    { g: 2, w: 70, x: 138, base: 176, far: 0.62 },
    { g: 3, w: 58, x: 786, base: 146, far: 0.7 },
    { g: 1, w: 62, x: 1082, base: 168, far: 0.66 },
    { g: 4, w: 118, x: 470, base: 164 },
    { g: 2, w: 164, x: 292, base: 240 },
    { g: 1, w: 150, x: 896, base: 226 },
    { g: 3, w: 112, x: 1014, base: 304 },
    { g: 0, w: 232, x: 596, base: 300 },
  ],
  lead: [
    { g: 2, w: 62, x: 176, base: 176, far: 0.66 },
    { g: 3, w: 54, x: 930, base: 136, far: 0.7 },
    { g: 4, w: 100, x: 420, base: 160 },
    { g: 1, w: 128, x: 330, base: 250 },
    { g: 3, w: 110, x: 986, base: 232 },
    { g: 0, w: 316, x: 566, base: 302 },
  ],
  rising: [
    { g: 2, w: 54, x: 1092, base: 126, far: 0.68 },
    { g: 0, w: 262, x: 304, base: 300 },
    { g: 1, w: 178, x: 602, base: 252 },
    { g: 4, w: 132, x: 808, base: 204 },
    { g: 3, w: 98, x: 962, base: 162 },
  ],
  drifting: [
    { g: 2, w: 70, x: 150, base: 178, far: 0.64 },
    { g: 3, w: 56, x: 668, base: 142, far: 0.7 },
    { g: 4, w: 122, x: 300, base: 246 },
    { g: 3, w: 106, x: 868, base: 196 },
    { g: 0, w: 276, x: 474, base: 302 },
    { g: 1, w: 216, x: 1064, base: 290 },
  ],
  one: [
    { g: 2, w: 78, x: 322, base: 214, far: 0.66 },
    { g: 1, w: 58, x: 1060, base: 190, far: 0.72 },
    { g: 0, w: 348, x: 590, base: 304 },
  ],
  pair: [
    { g: 3, w: 60, x: 800, base: 132, far: 0.7 },
    { g: 1, w: 190, x: 300, base: 250 },
    { g: 0, w: 300, x: 720, base: 302 },
  ],
};

// Which of them the landing page's picture has.
const HOME_SKY = "row";

export function OpenSky({ card, sky: named = HOME_SKY }: { card: Card; sky?: string }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";
  const horizon = lexicon ? 412 : 440;

  // The giant words. The landing page stands the last word of the site's
  // name there, and its headline goes in the field.
  const face = lexicon ? "title" : "display";
  const lead = 0.9;
  const track = lexicon ? -0.02 : -0.01;
  // No taller than leaves the groups room in the sky over them.
  const word = fit(face, home ? (site.name.split(" ").at(-1) ?? site.name) : card.title, {
    w: WIDE,
    h: lexicon ? 130 : 204,
    most: lexicon ? 176 : 236,
    least: 56,
    lead,
    track,
    lines: lexicon ? 1 : 3,
    tight: true,
  });
  const top = standOn(horizon, face, word, lead);
  // Where the first line's capitals top out.
  const capTop = horizon - (word.lines.length - 1) * word.size * lead - capHeight(face, word.size);
  const tail = word.size * 0.22;

  // A lexicon's name stands under the rest of its name, set smaller.
  const prefixSize = 40;
  const wordTop = lexicon ? capTop - prefixSize * 1.25 : capTop;

  // In the field: the headline on the landing page's picture, and on any
  // other the sentence that says what the page is.
  const below = horizon + tail + 14;
  const said = home
    ? fit("strong", card.title, {
        w: WIDE,
        h: H - below - 44,
        most: 50,
        least: 30,
        lead: 1.08,
        track: -0.015,
        lines: 2,
      })
    : fitSome("text", card.line, {
        w: WIDE - 40,
        h: H - below - 40,
        most: 34,
        least: 25,
        lead: 1.3,
        lines: 3,
        even: true,
      });

  // Top right, across from the name: what the page is, in a few words.
  const aside = home ? card.line : card.note;
  const asideWidth = aside ? measure("text", aside) * 26 : 0;

  // The groups go wherever the sky is free: over the title, and beside its
  // last line when that stops short.
  const last = word.lines.at(-1) ?? "";
  const lastWidth = measure(face, last, track) * word.size;
  const over: Rect = { x: SIDE, y: HEAD, w: WIDE, h: wordTop - 22 - HEAD };
  const beside: Rect = {
    x: SIDE + lastWidth + 70,
    y: horizon - capHeight(face, word.size) - 6,
    w: WIDE - lastWidth - 70,
    h: capHeight(face, word.size) - 14,
  };
  const overClouds = cloudsIn(over, GROUPS);
  const placed = home ? SKIES[named] : null;
  const clouds = placed
    ? placed.map(({ g, w, x, base, far }) => {
        const group = GROUPS[g];
        const look = far
          ? { members: group.members, seed: group.seed, ink: mix(paper, sky, far), dot: sky }
          : group;
        return { look, width: w, left: x, top: base - cloudHeight(look, w) };
      })
    : [...overClouds, ...cloudsIn(beside, GROUPS.slice(overClouds.length), 170)];

  return (
    <div style={{ display: "flex", width: W, height: H, background: sky, position: "relative" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: horizon,
          width: W,
          height: H - horizon,
          background: field,
        }}
      />
      {clouds.map((c) => (
        <Cloud key={`${c.look.seed}-${c.left}`} behind={sky} {...c} />
      ))}
      <div style={{ display: "flex", position: "absolute", left: SIDE + 2, top: 44 }}>
        <Brand color={paper} ground={sky} dot={sky} />
      </div>
      {aside && (
        <span
          style={{
            position: "absolute",
            left: W - SIDE - asideWidth - 2,
            top: 47,
            fontFamily: FONT.text,
            fontSize: 26,
            lineHeight: 1.2,
            color: mix(sky, paper, 0.86),
            whiteSpace: "nowrap",
          }}
        >
          {aside}
        </span>
      )}
      {card.prefix && (
        <span
          style={{
            position: "absolute",
            left: SIDE + 2,
            top: wordTop - 4,
            fontFamily: FONT.strong,
            fontSize: prefixSize,
            lineHeight: 1,
            letterSpacing: -0.4,
            color: mix(sky, paper, 0.78),
            whiteSpace: "nowrap",
          }}
        >
          {card.prefix}
        </span>
      )}
      <Lines
        fitted={word}
        face={face}
        lead={lead}
        track={track}
        color={paper}
        style={{ position: "absolute", left: SIDE - word.size * 0.035, top }}
      />
      <Lines
        fitted={said}
        face={home ? "strong" : "text"}
        lead={home ? 1.08 : 1.3}
        track={home ? -0.015 : 0}
        color={paper}
        style={{ position: "absolute", left: SIDE + 2, top: below }}
      />
    </div>
  );
}
