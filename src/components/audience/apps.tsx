import type { CSSProperties, ReactNode } from "react";
import type { DemoAppKey } from "@/content/demo-apps";
import type { ExampleGroup } from "@/content/groups";
import s from "./everyapp.module.css";

// The five made-up apps on the phone in "Same group, every app." on the
// organizers page (EveryApp.tsx), each drawn its own way: its own mark,
// colors, settings of the one typeface, layout and furniture. What they
// share is the group's row, which EveryApp.tsx draws over each of them in the
// same place, so the screens leave room for it, from 84 to 148 down.
//
// Drawn in the phone's own pixels, 298 by 594 for the screen, and zoomed to
// size (everyapp.module.css). Everything in them is made up, and the words are
// a draft for Dame; only the books in Dogear are real. The apps' names and
// what each is are in src/content/demo-apps.ts.

type People = ExampleGroup["people"];

// A face from the group by its initial, so the same people have the same
// colors in every app.
const colorOf = (people: People, initial: string) =>
  people.find((p) => p.initial === initial)?.color ?? "#b49cff";

export function Faces({ people }: { people: People }) {
  return (
    <span className={s.faces}>
      {people.slice(0, 4).map((p) => (
        <i key={p.initial + p.color} style={{ background: p.color }} />
      ))}
    </span>
  );
}

function Ico({ children }: { children: ReactNode }) {
  return (
    <svg className={s.ico} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

const ICON = {
  search: (
    <Ico>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </Ico>
  ),
  home: (
    <Ico>
      <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
    </Ico>
  ),
  calendar: (
    <Ico>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </Ico>
  ),
  ticket: (
    <Ico>
      <path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" />
    </Ico>
  ),
  person: (
    <Ico>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1-4 4-6 7-6s6 2 7 6" />
    </Ico>
  ),
  back: (
    <Ico>
      <path d="M15 5l-7 7 7 7" />
    </Ico>
  ),
  people: (
    <Ico>
      <circle cx="9" cy="9" r="3" />
      <circle cx="17" cy="10" r="2.4" />
      <path d="M3.5 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M15 14.6c2.6-.4 4.7 1 5.4 4.4" />
    </Ico>
  ),
  grid: (
    <Ico>
      <rect x="4" y="4" width="7" height="7" />
      <rect x="13" y="4" width="7" height="7" />
      <rect x="4" y="13" width="7" height="7" />
      <rect x="13" y="13" width="7" height="7" />
    </Ico>
  ),
  heart: (
    <Ico>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </Ico>
  ),
  plus: (
    <Ico>
      <path d="M12 5v14M5 12h14" />
    </Ico>
  ),
  check: (
    <Ico>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Ico>
  ),
  send: (
    <Ico>
      <path d="M12 19V6M6 11l6-6 6 6" />
    </Ico>
  ),
  bookmark: (
    <Ico>
      <path d="M7 4h10v16l-5-4-5 4z" />
    </Ico>
  ),
  timer: (
    <Ico>
      <circle cx="12" cy="13" r="7" />
      <path d="M12 13V9.5M10 3h4" />
    </Ico>
  ),
};

/** Each app's mark, drawn flat like the rest of the site. */
export const MARKS: Record<DemoAppKey, ReactNode> = {
  // A ticket stub with a star on it.
  showbill: (
    <svg className={s.mark} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2a5cf0" />
      <path
        d="M6 10H26V13.5A2.5 2.5 0 0 0 26 18.5V22H6V18.5A2.5 2.5 0 0 0 6 13.5Z"
        fill="#fbfaf6"
      />
      <path d="M20 11.5V20.5" stroke="#2a5cf0" strokeWidth="1.4" strokeDasharray="1.6 1.6" />
      <path d="M11.5 13.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#eeb111" />
    </svg>
  ),
  // A lens: a black disc with a pinhole in it, ringed in lilac.
  pinhole: (
    <svg className={s.mark} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="none" stroke="#7b5cff" strokeWidth="2.6" />
      <circle cx="16" cy="16" r="8.5" fill="#111111" />
      <circle cx="16" cy="16" r="2" fill="#ffffff" />
    </svg>
  ),
  // A page with its corner turned down.
  dogear: (
    <svg className={s.mark} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#b4442f" />
      <path d="M8 6H19L25 12V26H8Z" fill="#f5efe3" />
      <path d="M19 6V12H25Z" fill="#dcc6a4" />
      <path d="M11 16H22M11 19.5H22M11 23H17" stroke="#b4442f" strokeWidth="1.4" />
    </svg>
  ),
  // Two speech bubbles, one over the other.
  natter: (
    <svg className={s.mark} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2" y="4" width="18" height="14" rx="5" fill="#eeebe3" />
      <path d="M6 16v7l6-6z" fill="#eeebe3" />
      <rect
        x="12"
        y="11"
        width="18"
        height="13"
        rx="5"
        fill="#eeb111"
        stroke="#151a2c"
        strokeWidth="2"
        paintOrder="stroke"
      />
      <path d="M26 22v7l-6-6z" fill="#eeb111" />
    </svg>
  ),
  // A run's pace, up and down, to the dot where it ends.
  legwork: (
    <svg className={s.mark} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#14110f" />
      <path
        d="M6 22L11.5 14L16 19L21 10L26 15"
        fill="none"
        stroke="#ff5b24"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="15" r="2.6" fill="#fff7f0" />
    </svg>
  ),
};

/** What the mark sits on beside the phone, for the marks without a ground of their own. */
export const TILES: Record<DemoAppKey, string | undefined> = {
  showbill: undefined,
  pinhole: "#ffffff",
  dogear: undefined,
  natter: "#151a2c",
  legwork: undefined,
};

function Status() {
  return (
    <div className={s.status}>
      <span>9:41</span>
      <span className={s.battery}>
        <i />
      </span>
    </div>
  );
}

// Showbill, an events app: round, blue, wide and heavy, with a tab bar.
function Showbill({ people }: { people: People }) {
  return (
    <>
      <Status />
      <div className={`${s.head} ${s.sbHead}`}>
        {MARKS.showbill}
        <b className={s.sbWord}>Showbill</b>
        {ICON.search}
      </div>
      <div className={s.sbCard} />
      <div className={`${s.body} ${s.sbBody}`}>
        <div className={s.sbSeg}>
          <span data-on="">Upcoming</span>
          <span>Past</span>
          <span>Hosts</span>
        </div>
        <div className={s.sbEvent}>
          <div className={s.sbDate}>
            <small>Fri</small>
            <b>27</b>
            <small>Nov</small>
          </div>
          <div className={s.sbText}>
            <b>Open mic night</b>
            <small>8 pm · The back room</small>
            <span className={s.going}>
              <Faces people={people} />
              41 going
            </span>
          </div>
        </div>
        <div className={s.sbGo}>
          <span className={s.sbButton}>I'm going</span>
          <span>14 signed up to play</span>
        </div>
        <div className={`${s.sbEvent} ${s.sbLater}`}>
          <div className={s.sbDate}>
            <small>Wed</small>
            <b>2</b>
          </div>
          <div className={s.sbText}>
            <b>Quiz night</b>
            <small>7 pm · Upstairs</small>
          </div>
        </div>
      </div>
      <div className={s.sbTabs}>
        {ICON.home}
        <span data-on="">{ICON.calendar}</span>
        {ICON.ticket}
        {ICON.person}
      </div>
    </>
  );
}

// The tables the lattes in Pinhole stand on, in the site's colors.
const TABLES = [
  "#2a5cf0",
  "#14864a",
  "#eeb111",
  "#c9b8ff",
  "#ff8fb1",
  "#5fb2ff",
  "#14864a",
  "#eeb111",
  "#c9b8ff",
];

// Pinhole, a photos app: white, square, light and wide, photos to the edge.
function Pinhole() {
  return (
    <>
      <Status />
      <div className={`${s.head} ${s.phHead}`}>
        {ICON.grid}
        <span className={s.phWord}>
          {MARKS.pinhole}
          Pinhole
        </span>
        {ICON.heart}
      </div>
      <div className={s.phRule} />
      <div className={`${s.body} ${s.phBody}`}>
        <div className={s.phTitle}>
          <b>Latte art contest</b>
          <small>24 entries · Voting ends Sunday</small>
        </div>
        <div className={s.phGrid}>
          {TABLES.map((t, k) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed grid of photos
            <i key={k} style={{ "--t": t } as CSSProperties} data-voted={k === 4 || undefined}>
              {k === 4 ? <span className={s.phCheck}>{ICON.check}</span> : null}
            </i>
          ))}
        </div>
      </div>
      <span className={s.phAdd}>{ICON.plus}</span>
    </>
  );
}

// The books on the café's swap shelf in Dogear, all real. Their covers are
// the app's own plain ones, a color and the title, not the books' own.
const SHELF = [
  { title: "Braiding Sweetgrass", color: "#5f7f52" },
  { title: "The Left Hand of Darkness", color: "#d29a36" },
  { title: "Small Things Like These", color: "#7d2f25" },
  { title: "A Psalm for the Wild-Built", color: "#3e5c76" },
];

// Dogear, a book tracker: cream paper, brick red, and a bookplate round the
// group.
function Dogear() {
  return (
    <>
      <Status />
      <div className={`${s.head} ${s.dgHead}`}>
        {MARKS.dogear}
        <b className={s.dgWord}>Dogear</b>
        {ICON.bookmark}
      </div>
      <div className={s.dgPlate} />
      <div className={`${s.body} ${s.dgBody}`}>
        <div className={s.dgPick}>
          <span className={s.dgCover} style={{ background: "#2f4b7c" }}>
            Piranesi
          </span>
          <span className={s.dgText}>
            <b>Piranesi</b>
            <small>Susanna Clarke</small>
            <small>The café's pick for December</small>
            <span className={s.dgBar}>
              <i />
            </span>
            <small>38 regulars reading · 12 finished</small>
          </span>
        </div>
        <b className={s.dgShelfTitle}>On the swap shelf</b>
        <div className={s.dgShelf}>
          {SHELF.map((b) => (
            <span key={b.title} className={s.dgCover} style={{ background: b.color }}>
              {b.title}
            </span>
          ))}
        </div>
      </div>
      <div className={s.dgTabs}>
        <span>Shelf</span>
        <span data-on="">Reading</span>
        <span>Notes</span>
      </div>
    </>
  );
}

// Natter, a chat app: dark, round and mustard.
function Natter({ people }: { people: People }) {
  const messages = [
    { who: "Rosa", initial: "R", text: "Who's playing first on Friday?" },
    { who: "Lena", initial: "L", text: "Oat milk is back.", staff: true },
    { who: "Tomás", initial: "T", text: "Finally." },
  ];
  return (
    <>
      <Status />
      <div className={`${s.head} ${s.ntHead}`}>
        {ICON.back}
        {MARKS.natter}
        <b className={s.ntWord}>Natter</b>
        {ICON.people}
      </div>
      <div className={s.ntRule} />
      <div className={`${s.body} ${s.ntBody}`}>
        <span className={s.ntDay}>Today</span>
        {messages.map((m) => (
          <div key={m.who} className={s.ntMessage}>
            <i style={{ background: colorOf(people, m.initial) }}>{m.initial}</i>
            <p>
              <b className={s.ntWho}>
                {m.who}
                {m.staff ? <em className={s.role}>Staff</em> : null}
              </b>
              {m.text}
            </p>
          </div>
        ))}
        <div className={`${s.ntMessage} ${s.ntMine}`}>
          <p>Saving a seat for open mic</p>
        </div>
        <div className={s.ntCompose}>
          <span>Message the café</span>
          <span className={s.ntSend}>{ICON.send}</span>
        </div>
      </div>
    </>
  );
}

// Who's run the most this week in Legwork, in km.
const BOARD = [
  { who: "Dee", initial: "D", km: 21.4 },
  { who: "Rosa", initial: "R", km: 18.0 },
  { who: "Tomás", initial: "T", km: 12.5 },
  { who: "You", initial: "", km: 9.8 },
];

// Legwork, a fitness tracker: orange, black and narrow, heavy numbers.
function Legwork({ people }: { people: People }) {
  return (
    <>
      <Status />
      <div className={`${s.head} ${s.lwHead}`}>
        {MARKS.legwork}
        <b className={s.lwWord}>Legwork</b>
        {ICON.timer}
      </div>
      <div className={`${s.body} ${s.lwBody}`}>
        <div className={s.lwRun}>
          <span className={s.lwRunHead}>
            <b>Saturday run</b>
            <small>Sat 8 am · From the café</small>
          </span>
          <svg className={s.lwMap} viewBox="0 0 240 60" aria-hidden="true">
            <path
              d="M16 44C40 50 52 20 84 22S120 50 150 40 176 8 204 14 228 40 212 48 160 54 120 50 40 40 16 44Z"
              className={s.lwRoute}
            />
            <circle cx="16" cy="44" r="5" className={s.lwStart} />
          </svg>
          <span className={s.lwStats}>
            <span>
              <b>5.2</b> km
            </span>
            <span>
              <b>17</b> going
            </span>
            <span>Easy pace</span>
          </span>
        </div>
        <b className={s.lwBoardTitle}>This week</b>
        <ol className={s.lwBoard}>
          {BOARD.map((r) => (
            <li key={r.who}>
              <i style={{ background: r.initial ? colorOf(people, r.initial) : "#fff7f0" }}>
                {r.initial}
              </i>
              <span>{r.who}</span>
              <span className={s.lwBar}>
                <span style={{ width: `${(r.km / BOARD[0].km) * 100}%` }} />
              </span>
              <b>{r.km.toFixed(1)}</b>
            </li>
          ))}
        </ol>
      </div>
      <span className={s.lwGo}>Start a run</span>
    </>
  );
}

export const SCREENS: Record<DemoAppKey, (props: { people: People }) => ReactNode> = {
  showbill: Showbill,
  pinhole: Pinhole,
  dogear: Dogear,
  natter: Natter,
  legwork: Legwork,
};
