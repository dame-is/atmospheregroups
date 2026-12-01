import type { ReactNode } from "react";
import type { ITSELF } from "./copy";
import l from "./looks.module.css";

// The six groups on Itself's open side, each drawn as an object in one SVG. Units are tenths of
// Itself's --u (itself.module.css), so 10 here is 1em there. The names are set as SVG text in
// pieces, so a group renamed in groups.ts has to be redrawn here.

type Key = (typeof ITSELF.groups)[number]["key"];

function Drawn({
  w,
  h,
  turn = 0,
  children,
}: {
  w: number;
  h: number;
  turn?: number;
  children: ReactNode;
}) {
  return (
    <svg
      className={l.look}
      viewBox={`0 0 ${w} ${h}`}
      style={{ width: `${w / 10}em`, height: `${h / 10}em`, rotate: `${turn}deg` }}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// Rounds to a hundredth of a unit, finer than a screen draws, so nothing visible is lost.
const round = (n: number) => Math.round(n * 100) / 100;

// A round hole of radius r, to cut out of a filled path (fill-rule evenodd).
const hole = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

// The lattice on a card's back: diagonals both ways, `step` apart, across a w by h rectangle
// centered on the origin.
function lattice(w: number, h: number, step: number) {
  const d: string[] = [];
  const reach = (w + h) / 2;
  for (let c = -reach + step / 2; c < reach; c += step) {
    const [a, b] = [round(c - h / 2), round(c + h / 2)];
    d.push(`M${a} ${-h / 2}L${b} ${h / 2}M${b} ${-h / 2}L${a} ${h / 2}`);
  }
  return d.join("");
}
const LATTICE = lattice(55.6, 80.6, 6.2);

// A note on the staff: its head at x, y, and a stem up to `top`.
function Note({ x, y, top }: { x: number; y: number; top: number }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx="4.5" ry="3.2" transform={`rotate(-22 ${x} ${y})`} />
      <rect x={round(x + 3.05)} y={top} width="1.25" height={round(y - top - 0.8)} />
    </>
  );
}

// The corner of a playing card: the S of Sam's, and a diamond under it.
function Index() {
  return (
    <>
      <text className={l.cardIndex} x="-23.6" y="-28.6">
        S
      </text>
      <path className={l.pinkHot} d="M-23.6 -25.6l2.9 3.9-2.9 3.9-2.9-3.9Z" />
    </>
  );
}

const BIB_HOLES = hole(7, 7, 2.1) + hole(99, 7, 2.1);

// The matches in the tray, top to bottom: `y` is where each lies and `to` where its stick ends
// and its head starts, varied so they don't line up.
const MATCHES = [95.6, 93.4, 96.6, 94.2, 96, 93.8].map((to, k) => ({
  y: round(6.3 + k * 7.08),
  to,
}));

export const LOOKS: Record<Key, () => ReactNode> = {
  // The book club: a library book with a ribbon and a due-date sticker.
  book: () => (
    <Drawn w={75} h={98} turn={-4}>
      {/* The back board, the pages and the ribbon. */}
      <path className={l.goldDeep} d="M66 1 73 6.5V90.5H9L2 85Z" />
      <path className={l.paper} d="M66 3.7 70.5 7.2V88.2H8L3.9 85H66Z" />
      <path className={l.leaves} d="M67.5 4.9V86.1H5.3M69 6V87.2H6.7" />
      <path className={l.pink} d="M49 86.5h6V98l-3-3.2-3 3.2Z" />
      {/* The front board and the spine. */}
      <rect className={l.gold} x="2" y="1" width="64" height="84" />
      <rect className={l.ink} x="2" y="1" width="10" height="84" />
      <text className={l.bookTitle} x="17" y="25">
        Over
      </text>
      <text className={l.bookTitle} x="17" y="45.5">
        due
      </text>
      <text className={l.bookSub} x="17.4" y="77.6">
        Book Club
      </text>
      <g transform="rotate(12 51 60)">
        <circle className={l.paper} cx="51" cy="60" r="10.5" />
        <text className={l.sticker} x="51" y="58.6">
          Due
        </text>
        <text className={l.sticker} x="51" y="64.9">
          Thu
        </text>
      </g>
    </Drawn>
  ),

  // The choir: a concert poster with a phrase of music and a peeling corner.
  choir: () => (
    <Drawn w={80} h={98} turn={2}>
      <path className={l.ink} d="M0 0H80V87L69 98H0Z" />
      <path className={l.paper} d="M69 98V87H80Z" />
      <path className={l.staff} d="M0 18H80M0 25H80M0 32H80M0 39H80M0 46H80" />
      <g className={l.gold}>
        <Note x={13} y={42.5} top={18.5} />
        <Note x={28} y={35.5} top={14.5} />
        <path d="M16.05 18.5 32.3 14.5v3.6L16.05 22.1Z" />
        <Note x={47} y={32} top={11.5} />
        <Note x={62} y={25} top={7.5} />
        <path d="M50.05 11.5 66.3 7.5v3.6L50.05 15.1Z" />
      </g>
      <text className={l.choirSub} x="7" y="68">
        Tuesday night
      </text>
      <text className={l.choirTitle} x="6" y="89.5">
        Choir
      </text>
    </Drawn>
  ),

  // Game night: a playing card face up on one face down.
  game: () => (
    <Drawn w={90} h={100}>
      <g transform="translate(40 51.5) rotate(-11)">
        <rect className={l.paper} x="-31" y="-43.5" width="62" height="87" rx="5" />
        <rect className={l.lilac} x="-27.8" y="-40.3" width="55.6" height="80.6" rx="2.4" />
        <clipPath id="lo-look-back">
          <rect x="-27.8" y="-40.3" width="55.6" height="80.6" rx="2.4" />
        </clipPath>
        <path className={l.lattice} clipPath="url(#lo-look-back)" d={LATTICE} />
      </g>
      <g transform="translate(54 50) rotate(6)">
        <rect className={l.paper} x="-31" y="-43.5" width="62" height="87" rx="5" />
        <path className={l.pink} d="M0 -34 25 0 0 34-25 0Z" />
        <Index />
        <g transform="rotate(180)">
          <Index />
        </g>
        <text className={l.gameSub} x="0" y="-12.5">
          Sam's
        </text>
        <text className={l.gameTitle} x="0" y="3.6">
          Game
        </text>
        <text className={l.gameTitle} x="0" y="19">
          Night
        </text>
      </g>
    </Drawn>
  ),

  // The run club: a race bib with pin holes and a tear-off strip.
  run: () => (
    <Drawn w={106} h={78} turn={-3}>
      <path
        className={l.paper}
        fillRule="evenodd"
        d={`M2.5 0H103.5a2.5 2.5 0 0 1 2.5 2.5V75.5a2.5 2.5 0 0 1-2.5 2.5H2.5A2.5 2.5 0 0 1 0 75.5V2.5A2.5 2.5 0 0 1 2.5 0Z${BIB_HOLES}${hole(7, 71, 2.1)}${hole(99, 71, 2.1)}`}
      />
      <path
        className={l.ink}
        fillRule="evenodd"
        d={`M2.5 0H103.5a2.5 2.5 0 0 1 2.5 2.5V16H0V2.5A2.5 2.5 0 0 1 2.5 0Z${BIB_HOLES}`}
      />
      <text className={l.bibTop} x="53" y="11.2">
        Austin Run Club
      </text>
      <text className={l.bibNo} x="53" y="55">
        38
      </text>
      <path
        className={l.bibStrip}
        fillRule="evenodd"
        d={`M0 62.5H106V75.5a2.5 2.5 0 0 1-2.5 2.5H2.5A2.5 2.5 0 0 1 0 75.5Z${hole(7, 71, 2.1)}${hole(99, 71, 2.1)}`}
      />
      <path className={l.tear} d="M0 62.5H106" />
      <text className={l.bibFoot} x="53" y="72.6">
        Saturdays, 7 am
      </text>
    </Drawn>
  ),

  // The coffee shop: a matchbox with its tray slid open.
  coffee: () => (
    <Drawn w={110} h={68} turn={4}>
      {/* The tray: side, rim, inside and matches. */}
      <rect className={l.paperDeep} x="70" y="51" width="40" height="12.5" />
      <rect className={l.paper} x="70" y="3" width="40" height="48" />
      <rect className={l.ink} x="70" y="5.4" width="37.6" height="43.2" />
      <g className={l.paper}>
        {MATCHES.map((m) => (
          <rect key={m.y} x="70" y={m.y} width={round(m.to - 70)} height="6" />
        ))}
      </g>
      <g className={l.gold}>
        {MATCHES.map((m) => (
          <rect
            key={m.y}
            x={round(m.to - 2.8)}
            y={round(m.y - 0.4)}
            width="8.8"
            height="6.8"
            rx="3.4"
          />
        ))}
      </g>
      {/* The sleeve: the striker side, then the top with the label. */}
      <rect className={l.lilacDeep} x="0" y="54" width="72" height="14" />
      <rect className={l.ink} x="3.4" y="57.2" width="65.2" height="7.6" />
      <rect className={l.lilac} x="0" y="0" width="72" height="54" />
      <rect className={l.keyline} x="3.8" y="3.8" width="64.4" height="46.4" />
      <text className={l.matchTitle} x="36" y="29.6">
        Matchbox
      </text>
      <text className={l.matchSub} x="36" y="41.2">
        Coffee
      </text>
    </Drawn>
  ),

  // The tenants: a yard sign on a wire frame.
  tenants: () => (
    <Drawn w={108} h={98} turn={-2}>
      <path className={l.wire} d="M30 60V98M78 60V98M30 76H78" />
      <rect className={l.mint} x="0" y="0" width="108" height="66" />
      <rect className={l.ink} x="0" y="0" width="108" height="17" />
      <text className={l.signSub} x="8" y="12">
        Maple Ave
      </text>
      <text className={l.signTitle} x="7" y="47.5">
        Tenants
      </text>
      <text className={l.signFoot} x="8" y="59">
        We meet Mondays
      </text>
    </Drawn>
  ),
};
