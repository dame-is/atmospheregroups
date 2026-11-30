import type { Card } from "@/lib/share/cards";
import { fit, fitSome, measure } from "@/lib/share/fit";
import { Brand, Cloud, cloudHeight, DAY, FONT, GROUPS, H, Lines, mix, SIDE, W } from "./parts";

// Signal: the mustard, all of it. The site keeps its signal for the one
// thing that matters on a screen; in a feed full of other links, that's the
// picture. Ink on mustard like the site's Get started, the title across the
// top, and the mark's cloud in ink sheets, big, coming in from the corner.

const { ink, signal } = DAY;
const SOFT = mix(signal, ink, 0.78);
const WIDE = W - 2 * SIDE;
// The cloud: the book club's shape, in ink.
const LOOK = { members: GROUPS[0].members, seed: GROUPS[0].seed, ink };
const CLOUD = 600;

export function Signal({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";
  const face = lexicon ? "title" : "display";
  const lead = lexicon ? 1 : 0.96;
  const track = lexicon ? -0.02 : -0.01;

  const title = fit(face, card.title, {
    w: WIDE,
    h: home ? 220 : 210,
    most: lexicon ? 150 : 156,
    least: 48,
    lead,
    track,
    lines: lexicon ? 1 : 2,
    even: true,
  });
  const top = 128 + (card.prefix ? 50 : 0);
  const titleEnd = top + title.lines.length * title.size * lead;
  // What the page is, down the left, beside the cloud.
  const said = fitSome("text", card.line, {
    w: 500,
    h: H - 56 - titleEnd - 30,
    most: 32,
    least: 24,
    lead: 1.3,
    lines: 5,
    even: true,
  });
  const saidTall = said.lines.length * said.size * 1.3;
  const aside = card.note;
  const asideWidth = aside ? measure("text", aside) * 26 : 0;
  const tall = cloudHeight(LOOK, CLOUD);

  return (
    <div
      style={{
        display: "flex",
        width: W,
        height: H,
        background: signal,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Cloud look={LOOK} behind={signal} width={CLOUD} left={W - CLOUD + 34} top={H - tall + 40} />
      <div style={{ display: "flex", position: "absolute", left: SIDE + 2, top: 44 }}>
        <Brand color={ink} ground={signal} dot={DAY.paper} />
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
            color: SOFT,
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
            top: top - 50,
            fontFamily: FONT.strong,
            fontSize: 40,
            lineHeight: 1.25,
            letterSpacing: -0.4,
            color: SOFT,
          }}
        >
          {card.prefix}
        </span>
      )}
      <Lines
        fitted={title}
        face={face}
        lead={lead}
        track={track}
        color={ink}
        style={{ position: "absolute", left: SIDE - title.size * 0.03, top }}
      />
      <Lines
        fitted={said}
        face="text"
        lead={1.3}
        color={ink}
        style={{ position: "absolute", left: SIDE + 2, top: H - 56 - saidTall }}
      />
    </div>
  );
}
