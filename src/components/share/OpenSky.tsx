import type { Card } from "@/lib/share/cards";
import { capHeight, fit, fitSome, measure } from "@/lib/share/fit";
import { site } from "@/lib/site";
import {
  Brand,
  Cloud,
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

export function OpenSky({ card }: { card: Card }) {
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
  const clouds = [...overClouds, ...cloudsIn(beside, GROUPS.slice(overClouds.length), 170)];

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
        <Cloud key={c.look.seed} behind={sky} {...c} />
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
