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

// The open-sky share picture: sky over field, groups in their own colors, and the title in giant
// paper-white letters standing on the horizon, with what the page is in the field below.

const { paper, sky, field } = DAY;
const WIDE = W - 2 * SIDE;
// The foot of the brand row; the sky below it is free for the groups.
const HEAD = 104;

// One hand-placed cloud: its index in GROUPS, then width, left edge and base, in px. `far`, 0 to 1,
// draws it paler, toward the sky's color, as a group in the distance.
interface Placed {
  g: number;
  w: number;
  x: number;
  base: number;
  far?: number;
}

// The home picture's sky, placed by hand for `word` and listed back to front. The capital reaches
// higher than the small letters, so the sky to its right is deeper, and this uses that room. For
// any other word the groups fall back to cloudsIn, side by side.
const HOME_SKY: { word: string; clouds: Placed[] } = {
  word: "Groups",
  clouds: [
    { g: 2, w: 62, x: 176, base: 176, far: 0.66 },
    { g: 3, w: 54, x: 930, base: 136, far: 0.7 },
    { g: 4, w: 100, x: 420, base: 160 },
    { g: 1, w: 128, x: 330, base: 250 },
    { g: 3, w: 110, x: 986, base: 232 },
    { g: 0, w: 316, x: 566, base: 302 },
  ],
};

export function OpenSky({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";
  const horizon = lexicon ? 412 : 440;

  // The giant words: the last word of the site's name on the home picture, else the title.
  const face = lexicon ? "title" : "display";
  const lead = 0.9;
  const track = lexicon ? -0.02 : -0.01;
  // Capped so the groups keep room in the sky above.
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

  // A lexicon's NSID prefix sits above its name, set smaller.
  const prefixSize = 40;
  const wordTop = lexicon ? capTop - prefixSize * 1.25 : capTop;

  // In the field: the headline on the home picture, the page's description on any other.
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

  // Top right, across from the brand: a few words on what the page is.
  const aside = home ? card.line : card.note;
  const asideWidth = aside ? measure("text", aside) * 26 : 0;

  // The groups go wherever the sky is free: over the title, and beside its last line when that
  // stops short.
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
  const placed = home && word.lines.join(" ") === HOME_SKY.word ? HOME_SKY.clouds : null;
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
