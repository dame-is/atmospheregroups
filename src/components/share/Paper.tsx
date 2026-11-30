import type { Card } from "@/lib/share/cards";
import { fit, fitSome } from "@/lib/share/fit";
import { site } from "@/lib/site";
import { Brand, DAY, FONT, H, Lines, mix, SIDE, W } from "./parts";

// Paper: a sheet of the site's reading pages. Paper and ink, the twelve
// columns drawn as thin rules, the running head ruled off under the name,
// and at the foot what the site's foot has in its field: the address, a
// press sheet's color bar and a registration mark. The only color is in
// that bar, the stage's chip and a headline's full stop.

const { paper, ink, signal } = DAY;
const SOFT = mix(paper, ink, 0.66);
const EDGE = mix(paper, ink, 0.4);
const RULE = mix(paper, ink, 0.08);
// The signal as type on the day paper (--signal-deep in site.css).
const DEEP = "#9c6f00";
const WIDE = W - 2 * SIDE;
const HEAD = 96;
const FOOT = 540;
const SWATCHES = [DAY.ink, DAY.paper, DAY.sky, DAY.field, DAY.signal];

export function Paper({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";
  const face = lexicon ? "title" : "display";
  const lead = lexicon ? 1 : 0.96;
  const track = lexicon ? -0.02 : -0.01;

  // Under the title, what the page is. The landing page's line goes in the
  // foot instead, and its headline takes the room.
  const said = home
    ? undefined
    : fitSome("text", card.line, {
        w: 900,
        h: 124,
        most: 32,
        least: 25,
        lead: 1.3,
        lines: 3,
        even: true,
      });
  const saidTall = said ? said.lines.length * said.size * 1.3 + 26 : 0;
  const prefixTall = card.prefix ? 52 : 0;
  const title = fit(face, card.title, {
    w: WIDE,
    h: FOOT - HEAD - 84 - saidTall - prefixTall,
    most: lexicon ? 150 : 156,
    least: 48,
    lead,
    track,
    lines: lexicon ? 1 : 3,
    even: true,
  });
  const small = home ? card.line : (card.note ?? site.domain);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: W,
        height: H,
        background: paper,
        color: ink,
        position: "relative",
      }}
    >
      {/* The twelve columns, as rules behind everything. */}
      {[...Array(13).keys()].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: SIDE + (i * WIDE) / 12,
            top: 0,
            width: 1,
            height: H,
            background: RULE,
          }}
        />
      ))}
      {/* The running head: the name, the tagline and how far along it is. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: HEAD,
          padding: `0 ${SIDE + 2}px`,
          borderBottom: `2px solid ${EDGE}`,
        }}
      >
        <Brand color={ink} ground={paper} size={28} />
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontFamily: FONT.text, fontSize: 24, color: SOFT }}>{site.tagline}</span>
          {site.stage && (
            <span
              style={{
                fontFamily: FONT.strong,
                fontSize: 20,
                lineHeight: 1,
                color: DEEP,
                border: `2px solid ${DEEP}`,
                padding: "5px 10px 6px",
              }}
            >
              {site.stage}
            </span>
          )}
        </div>
      </div>
      {/* The title, and under it what the page is. */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flexGrow: 1,
          padding: `0 ${SIDE}px 8px`,
        }}
      >
        {card.prefix && (
          <span
            style={{
              fontFamily: FONT.strong,
              fontSize: 40,
              lineHeight: 1.3,
              letterSpacing: -0.4,
              color: SOFT,
              marginLeft: 2,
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
          stop={signal}
          style={{ marginLeft: -title.size * 0.03 }}
        />
        {said && (
          <Lines
            fitted={said}
            face="text"
            lead={1.3}
            color={SOFT}
            style={{ marginTop: 26, marginLeft: 2 }}
          />
        )}
      </div>
      {/* The foot: the small print, the color bar and the registration mark. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: H - FOOT,
          padding: `0 ${SIDE + 2}px`,
          borderTop: `2px solid ${EDGE}`,
        }}
      >
        <span style={{ fontFamily: FONT.text, fontSize: 26, color: ink }}>{small}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", border: `1px solid ${EDGE}` }}>
            {SWATCHES.map((color) => (
              <div key={color} style={{ width: 24, height: 24, background: color }} />
            ))}
          </div>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <circle cx="13" cy="13" r="7.5" fill="none" stroke={ink} strokeWidth="1.5" />
            <path d="M13 0v26M0 13h26" stroke={ink} strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
