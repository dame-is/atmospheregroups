import type { Card } from "@/lib/share/cards";
import { fit, fitSome } from "@/lib/share/fit";
import { Brand, DAY, FONT, H, Lines, mix, SIDE, W } from "./parts";

// As it is now: the one share picture the site had until 2026-11-30, for
// every page, with each page's own words in it. The name beside the mark,
// the title in the giant letters, and a line on a band of sky over a strip
// of field. Here to compare the others with.

const { paper, ink, sky, field } = DAY;
const WIDE = W - 2 * SIDE;
// The band of sky and the strip of field across the bottom, and the room
// the title has above the band.
const BAND = 107;
const STRIP = 63;
const HEAD_TOP = 140;
const HEAD_GAP = 36;

export function AsNow({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const prefixTall = card.prefix ? 54 : 0;
  const title = fit("display", card.title, {
    w: WIDE,
    h: H - BAND - STRIP - HEAD_TOP - HEAD_GAP - prefixTall,
    most: 150,
    least: 40,
    lead: 0.94,
    lines: lexicon ? 1 : 3,
  });
  const line = fitSome("text", card.line, {
    w: WIDE,
    h: BAND - 24,
    most: 30,
    least: 22,
    lead: 1.25,
    lines: 2,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: W,
        height: H,
        background: paper,
        color: ink,
      }}
    >
      <div style={{ display: "flex", padding: `44px ${SIDE + 2}px 0` }}>
        <Brand color={ink} ground={paper} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          flexGrow: 1,
          padding: `0 ${SIDE}px ${HEAD_GAP}px`,
        }}
      >
        {card.prefix && (
          <span
            style={{
              fontFamily: FONT.strong,
              fontSize: 40,
              lineHeight: 1.3,
              color: mix(paper, ink, 0.66),
              marginLeft: 2,
            }}
          >
            {card.prefix}
          </span>
        )}
        <Lines fitted={title} face="display" lead={0.94} color={ink} />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: BAND,
          padding: `0 ${SIDE + 2}px`,
          background: sky,
        }}
      >
        <Lines fitted={line} face="text" lead={1.25} color={paper} />
      </div>
      <div style={{ display: "flex", height: STRIP, background: field }} />
    </div>
  );
}
