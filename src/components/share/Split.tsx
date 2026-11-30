import { type Card, cards } from "@/lib/share/cards";
import { fit, fitSome } from "@/lib/share/fit";
import { site } from "@/lib/site";
import { Brand, Cloud, cloudHeight, DAY, FONT, GROUPS, H, Lines, mix, SIDE, W } from "./parts";

// Split: the page's words on paper, and beside them a window on what
// they're for: a piece of sky over the field with one group out in it, in
// its own color. Each page has a different group, so the pictures tell
// apart at a glance, and a quieter one further off for some depth.

const { paper, ink, sky, field } = DAY;
const SOFT = mix(paper, ink, 0.66);
// Where the paper ends and the window starts, and its horizon.
const EDGE = 752;
const HORIZON = 474;
const TEXT = EDGE - SIDE - 50;

export function Split({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";

  // One typeface setting for every title here: the column is too narrow for
  // the widest one.
  const face = "title";
  const lead = 1;
  const track = -0.02;
  const said = home
    ? undefined
    : fitSome("text", card.line, {
        w: TEXT,
        h: 150,
        most: 29,
        least: 24,
        lead: 1.32,
        lines: 4,
        even: true,
      });
  const saidTall = said ? said.lines.length * said.size * 1.32 + 24 : 0;
  const prefixTall = card.prefix ? 46 : 0;
  const title = fit(face, card.title, {
    w: TEXT,
    h: 400 - saidTall - prefixTall,
    most: lexicon ? 120 : 132,
    least: 44,
    lead,
    track,
    lines: lexicon ? 1 : 3,
    even: true,
  });
  const small = home ? card.line : (card.note ?? site.domain);

  // The page's group, by its place among the pages, and the next one along
  // further off.
  const place = Math.max(0, cards().indexOf(card));
  const near = GROUPS[place % GROUPS.length];
  const far = GROUPS[(place + 2) % GROUPS.length];
  const window = W - EDGE;
  const nearWide = Math.min(330, 300 * Math.sqrt(near.members / 36));
  const nearTall = cloudHeight(near, nearWide);

  return (
    <div style={{ display: "flex", width: W, height: H, background: paper, position: "relative" }}>
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: EDGE,
          top: 0,
          width: window,
          height: H,
          background: sky,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: EDGE,
          top: HORIZON,
          width: window,
          height: H - HORIZON,
          background: field,
        }}
      />
      <Cloud
        look={{ members: far.members, seed: far.seed, ink: mix(paper, sky, 0.5) }}
        behind={sky}
        width={130}
        left={EDGE + window - 176}
        top={84}
      />
      <Cloud
        look={near}
        behind={sky}
        width={nearWide}
        left={EDGE + (window - nearWide) / 2 - 8}
        top={318 - nearTall}
      />
      <div style={{ display: "flex", position: "absolute", left: SIDE + 2, top: 44 }}>
        <Brand color={ink} ground={paper} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "absolute",
          left: SIDE,
          top: 104,
          width: TEXT + 20,
          height: 424,
        }}
      >
        {card.prefix && (
          <span
            style={{
              fontFamily: FONT.strong,
              fontSize: 36,
              lineHeight: 1.25,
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
          style={{ marginLeft: -title.size * 0.02 }}
        />
        {said && (
          <Lines
            fitted={said}
            face="text"
            lead={1.32}
            color={SOFT}
            style={{ marginTop: 24, marginLeft: 2 }}
          />
        )}
      </div>
      <span
        style={{
          position: "absolute",
          left: SIDE + 2,
          top: H - 78,
          fontFamily: FONT.text,
          fontSize: 25,
          lineHeight: 1.2,
          color: ink,
        }}
      >
        {small}
      </span>
    </div>
  );
}
