import type { CSSProperties } from "react";
import m from "./homes.module.css";

// The six groups outside, each in a home of its own. Every home fills the
// same slot FriendCorp gives the group's grey card, so the line can pass
// through a card and show both. What differs is everything inside the slot:
// the typeface, the colors, and the one thing that kind of group would put
// first. A book club has a shelf and its dates, a café its sign, a run club
// its route, a garden its beds, a choir its staff, a tool library what's in.
// The groups also count their people in their own words.
//
// Sizes are in --u, a hundredth of the home's width when it's wide, so a
// home keeps its proportions from a phone to a desk. Under 260px wide a home
// drops its small print and sets what's left larger.

/* Overdue Book Club: a shelf, and the meetings as dates due. */

const SPINE_COLORS = ["#e9502f", "#1f6f63", "#e3a92b", "#27365e", "#f0b9a3", "#2a1d14", "#cdb98f"];

// A shelf of spines, sized and colored by a fixed pattern so it's the same on
// every render. One leans on its neighbor. A small home shows the first
// fourteen; they share the shelf's width between them either way.
const SPINES = Array.from({ length: 22 }, (_, i) => {
  const a = (i * 7919 + 13) % 17;
  const b = (i * 104729 + 7) % 13;
  return {
    w: 2.2 + (a % 6) * 0.52,
    h: 12.5 + (b % 7) * 0.95,
    color: SPINE_COLORS[(i * 5 + (a % 3)) % SPINE_COLORS.length],
    band: b % 3 === 0,
    lean: i === 10,
    extra: i >= 14,
  };
});

function BookClub() {
  return (
    <article className={`${m.home} ${m.book}`}>
      <div className={m.bookText}>
        <b>
          <i className={m.overdue}>Overdue</i>
          <br />
          Book Club
        </b>
        <span className={m.small}>214 readers. Thursdays at 7, Room B.</span>
      </div>
      <div className={m.slip}>
        <span className={m.slipHead}>Date due</span>
        {["14 Mar", "28 Mar", "11 Apr", ""].map((date) => (
          <i key={date}>
            <span className={m.stamp}>{date}</span>
          </i>
        ))}
      </div>
      <div className={m.shelf}>
        {SPINES.map((s, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that never reorders
            key={i}
            data-band={s.band || undefined}
            data-lean={s.lean || undefined}
            data-extra={s.extra || undefined}
            style={{ "--w": s.w, "--h": s.h, "--c": s.color } as CSSProperties}
          />
        ))}
      </div>
    </article>
  );
}

/* Matchbox Coffee Shop: the face of a matchbox, striker down the side. */

function CoffeeShop() {
  return (
    <article className={`${m.home} ${m.coffee}`}>
      <div className={m.label}>
        <svg viewBox="0 0 64 34" aria-hidden="true" className={m.matches}>
          <path d="M11 30 49 8M53 30 15 8" />
          <ellipse cx="51.5" cy="6.6" rx="4.6" ry="3.3" transform="rotate(-30 51.5 6.6)" />
          <ellipse cx="12.5" cy="6.6" rx="4.6" ry="3.3" transform="rotate(30 12.5 6.6)" />
        </svg>
        <b>Matchbox</b>
        <span className={m.coffeeSub}>Coffee Shop</span>
        <span className={m.small}>Open mic, Thursdays at 8. 312 regulars.</span>
      </div>
      <span className={m.striker} />
    </article>
  );
}

/* Austin Run Club: Saturday's route. */

function RunClub() {
  return (
    <article className={`${m.home} ${m.run}`}>
      <svg
        viewBox="0 0 200 122"
        preserveAspectRatio="xMaxYMid meet"
        aria-hidden="true"
        className={m.route}
      >
        <defs>
          <linearGradient
            id="dl-route"
            gradientUnits="userSpaceOnUse"
            x1="100"
            y1="110"
            x2="196"
            y2="32"
          >
            <stop offset="0" stopColor="#ffb02e" />
            <stop offset="0.55" stopColor="#ff5a36" />
            <stop offset="1" stopColor="#ff2e7e" />
          </linearGradient>
        </defs>
        <path
          className={m.routeLine}
          d="M104 97C92 83 100 63 118 57S140 41 156 35S192 37 194 56S180 79 172 91S148 113 130 111S110 105 104 97Z"
        />
        <g className={m.routeMiles}>
          <circle cx="118" cy="57" r="2.1" />
          <circle cx="156" cy="35" r="2.1" />
          <circle cx="194" cy="56" r="2.1" />
          <circle cx="172" cy="91" r="2.1" />
        </g>
        <circle className={m.routeStart} cx="104" cy="97" r="4" />
      </svg>
      <b>
        Austin
        <br />
        Run Club
      </b>
      <span className={m.small}>
        <em className={m.runWhen}>Saturdays 7 am</em>
        <span className={m.runMore}>5 mile loop</span>
        <span className={m.runMore}>38 runners</span>
      </span>
    </article>
  );
}

/* Maple Street Garden: the beds, and which one is free. */

const BEDS = ["a", "t", "b", "c", "s", "c", "soil", "a", "b", "a", "t", "free"] as const;

function Garden() {
  return (
    <article className={`${m.home} ${m.garden}`}>
      <div className={m.gardenText}>
        <b>
          Maple
          <br className={m.wideOnly} /> Street
          <br /> Garden
        </b>
        <span className={m.small}>61 gardeners. Bed 12 is free.</span>
      </div>
      <div className={m.beds}>
        {BEDS.map((kind, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that never reorders
            key={i}
            data-bed={kind}
          >
            {kind === "free" ? "12" : null}
          </i>
        ))}
      </div>
    </article>
  );
}

/* Low Tide Choir: a staff that turns into the sea. */

// Five lines that run straight on the left, as a staff does, and swell into
// waves toward the right.
const STAFF = Array.from({ length: 5 }, (_, k) => {
  const points: string[] = [];
  for (let x = 0; x <= 200; x += 2) {
    const t = x / 200;
    const swell = Math.max(0, (t - 0.3) / 0.7) ** 1.5;
    const y = 31 + k * 7 + Math.sin(t * Math.PI * 4.6 + k * 0.5) * 8.5 * swell;
    points.push(`${x} ${y.toFixed(2)}`);
  }
  return `M${points.join("L")}`;
});

// Notes on the straight part: [x, y on the staff, stem up].
const NOTES: [number, number, boolean][] = [
  [14, 52, true],
  [26, 45, true],
  [38, 48.5, true],
  [50, 38, false],
];

function Choir() {
  return (
    <article className={`${m.home} ${m.choir}`}>
      <span className={`${m.small} ${m.choirWhen}`}>Rehearsals Tuesdays at 7:30</span>
      <span className={`${m.small} ${m.choirVoices}`}>27 voices</span>
      <svg
        viewBox="0 0 200 90"
        preserveAspectRatio="xMinYMid slice"
        aria-hidden="true"
        className={m.staff}
      >
        {STAFF.map((d) => (
          <path key={d} d={d} />
        ))}
        {NOTES.map(([x, y, up]) => (
          <g key={x} data-last={x === 50 || undefined}>
            <ellipse cx={x} cy={y} rx="3.5" ry="2.6" transform={`rotate(-22 ${x} ${y})`} />
            <line
              x1={up ? x + 3.2 : x - 3.2}
              y1={y}
              x2={up ? x + 3.2 : x - 3.2}
              y2={up ? y - 19 : y + 19}
            />
          </g>
        ))}
      </svg>
      <b>
        Low Tide <span className={m.choirWord}>Choir</span>
      </b>
    </article>
  );
}

/* Northside Tool Library: what's in and what's out. */

const STOCK = [
  { name: "Cordless drill", state: "In", there: true },
  { name: "Ladder, 8 ft", state: "Out to Friday", there: false },
  { name: "Tile saw", state: "In", there: true },
];

function ToolLibrary() {
  return (
    <article className={`${m.home} ${m.tools}`}>
      <b>
        Northside <br />
        Tool Library
      </b>
      <ul className={m.stock}>
        {STOCK.map((s) => (
          <li key={s.name}>
            <span>{s.name}</span>
            <em data-in={s.there || undefined}>{s.state}</em>
          </li>
        ))}
      </ul>
      <span className={`${m.small} ${m.toolsFoot}`}>
        <span>140 borrowers</span>
        <span>Open Saturdays 9 to 1</span>
      </span>
    </article>
  );
}

/** The six homes, in the order FriendCorp lists the groups. */
export function Homes({ cell }: { cell: string }) {
  return (
    <>
      <div className={cell}>
        <BookClub />
      </div>
      <div className={cell}>
        <CoffeeShop />
      </div>
      <div className={cell}>
        <RunClub />
      </div>
      <div className={cell}>
        <Garden />
      </div>
      <div className={cell}>
        <Choir />
      </div>
      <div className={cell}>
        <ToolLibrary />
      </div>
    </>
  );
}
