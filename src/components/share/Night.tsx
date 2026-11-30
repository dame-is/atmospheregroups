import type { Card } from "@/lib/share/cards";
import { fit, fitSome } from "@/lib/share/fit";
import { site } from "@/lib/site";
import { Brand, Cloud, cloudsIn, DAY, FONT, GROUPS, H, Lines, mix, NIGHT, SIDE, W } from "./parts";

// Night: the site by night, when the paper turns to the night sky. Stars
// over everything, as the night's sky has them (scripts/stars.mjs), the
// title in paper white low on the left, a few of the groups up among the
// stars, and the night's field along the bottom with the small print in it.

const { paper: sky, ink: paper, field } = NIGHT;
const SOFT = mix(sky, paper, 0.72);
const WIDE = W - 2 * SIDE;
const STRIP = 78;

// The same kind of sky as the site's, made the same way: most stars small
// and faint, a few bigger and clearer. Seeded, so every picture has the same
// sky.
function stars() {
  let s = 41;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return [...Array(150).keys()].map((i) => {
    const k = next() ** 2.2;
    return {
      i,
      x: Math.round(next() * W),
      y: Math.round(next() * (H - STRIP)),
      r: Number((0.8 + 1.7 * k).toFixed(2)),
      a: Number((0.3 + 0.55 * (0.3 * next() + 0.7 * k)).toFixed(2)),
    };
  });
}
const STARS = stars();

export function Night({ card }: { card: Card }) {
  const lexicon = card.kind === "lexicon";
  const home = card.kind === "home";
  const face = lexicon ? "title" : "display";
  const lead = lexicon ? 1 : 0.96;
  const track = lexicon ? -0.02 : -0.01;

  // The landing page's line goes in the field, and its headline takes the room.
  const said = home
    ? undefined
    : fitSome("text", card.line, {
        w: 880,
        h: 90,
        most: 32,
        least: 25,
        lead: 1.3,
        lines: 2,
        even: true,
      });
  const saidTall = said ? said.lines.length * said.size * 1.3 + 22 : 0;
  const prefixTall = card.prefix ? 50 : 0;
  const title = fit(face, card.title, {
    w: WIDE,
    h: home ? 300 : 210,
    most: lexicon ? 150 : 150,
    least: 48,
    lead,
    track,
    lines: lexicon ? 1 : 3,
    even: true,
  });
  const titleTall = title.lines.length * title.size * lead;
  // The block of words sits low, over the field.
  const bottom = H - STRIP - 40;
  const top = bottom - saidTall - titleTall - prefixTall;
  const small = home ? card.line : (card.note ?? site.domain);

  // The groups, up to the right of the name, over the words.
  const clouds = cloudsIn({ x: 470, y: 46, w: W - SIDE - 470, h: top - 46 - 26 }, GROUPS, 230);

  // No stars among the words or the name, where one reads as a full stop.
  const wide = Math.max(title.width, said?.width ?? 0) + 24;
  const stars = STARS.filter(
    (star) =>
      !(star.x < SIDE + wide && star.y > top - 14 && star.y < bottom + 14) &&
      !(star.x < 520 && star.y > 30 && star.y < 96),
  );

  return (
    <div style={{ display: "flex", width: W, height: H, background: sky, position: "relative" }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", left: 0, top: 0 }}
        aria-hidden="true"
      >
        {stars.map((star) => (
          <circle
            key={star.i}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={DAY.paper}
            fillOpacity={star.a}
          />
        ))}
      </svg>
      {clouds.map((c) => (
        <Cloud key={c.look.seed} behind={sky} {...c} />
      ))}
      <div style={{ display: "flex", position: "absolute", left: SIDE + 2, top: 44 }}>
        <Brand color={paper} ground={sky} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: SIDE,
          top,
        }}
      >
        {card.prefix && (
          <span
            style={{
              fontFamily: FONT.strong,
              fontSize: 40,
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
          color={paper}
          stop={NIGHT.signal}
          style={{ marginLeft: -title.size * 0.03 }}
        />
        {said && (
          <Lines
            fitted={said}
            face="text"
            lead={1.3}
            color={SOFT}
            style={{ marginTop: 22, marginLeft: 2 }}
          />
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          position: "absolute",
          left: 0,
          top: H - STRIP,
          width: W,
          height: STRIP,
          padding: `0 ${SIDE + 2}px`,
          background: field,
          color: DAY.paper,
          fontFamily: FONT.text,
          fontSize: 26,
        }}
      >
        {small}
      </div>
    </div>
  );
}
