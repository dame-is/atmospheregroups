import { BOX } from "../breakout/copy";
import { Letters } from "../breakout/Letters";
import s from "./box.module.css";
import { APP } from "./copy";
import { CUTS } from "./pressure";

// Liftoff's box: FriendCorp's app, drawn as a window, with the word shut in
// it and the sky and the field that open out behind it. A bar across the top
// has the app's name, and under it is a toolbar with a search field. Down the
// left is the app's menu, open on Groups, and down the right a column with a
// button to start a group and groups it suggests. Between them is the page of
// the groups you're in: tabs over it, a heading, which is the word, and a list
// under it. So the heading has something on every side of it. It's an
// ordinary app with nothing wrong in it, only too small: the heading grows
// and crushes what's on every side of it against the window's sides, flatter
// with every shove, and then pushes the window out (pressure.ts). Like the
// site, nothing in it has rounded corners.
//
// Where Breakout's box is opened, this one bursts. So its outline is one
// drawing: it swells as one, cracks, and breaks into the pieces drawn here.
// Everything in the window bends with it. For that the script keeps copies of
// the window's inside, cut into a grid of tiles, and maps each tile onto the
// shape the window has where it stands. Until the script is running a plain frame stands in
// for the window, and without scripts the group is shown already out.
//
// Everything pressure.ts moves or measures is marked: with data-box what it
// finds, with data-row each bar of the window's inside, with data-side what
// in a bar keeps to the start or the end of it as the side bows, and with
// data-part what it moves in the page. The app's name and the word are
// Breakout's (its copy.ts). What else is written in the app is Liftoff's
// (copy.ts).
export function Box() {
  return (
    <div className={s.box} data-box="box">
      <div className={s.sky} aria-hidden="true" />
      <div className={s.field} aria-hidden="true" />
      <i className={s.probe} data-box="probe" aria-hidden="true" />
      <i className={s.gauge} data-box="gauge" aria-hidden="true" />
      <div className={s.inside} aria-hidden="true" />
      <svg className={s.pane} aria-hidden="true">
        <path data-box="pane" />
      </svg>
      <div className={s.word} data-box="word" aria-hidden="true">
        <Letters text="Groups" className={s.l} />
      </div>
      <div className={s.chrome} data-box="chrome" aria-hidden="true">
        {/* The top bar is two halves, so it can break in two. */}
        <div className={s.lid} data-row="lid">
          <span className={s.half} data-box="tag">
            <span data-side="start">{BOX.app}</span>
          </span>
          <span className={`${s.half} ${s.buttons}`} data-box="tag">
            <span className={s.dots} data-side="end">
              <i />
              <i />
              <i />
            </span>
          </span>
        </div>
        <div className={s.tabs} data-box="tabs" data-row="tabs">
          <span className={s.search} data-side="start">
            <Glyph name="search" />
            {APP.search}
          </span>
          <span className={s.me} data-side="end">
            <Glyph name="bell" />
            <i className={s.avatar} />
          </span>
        </div>
        {/* The page: tabs over the heading, and the list under it. The
            heading is the word, which isn't in here. */}
        <div className={s.pages} data-part="pages">
          {APP.pages.map((page) => (
            <span
              key={page.label}
              className={s.page}
              data-on={page.on ? "" : undefined}
              data-roomy={page.roomy ? "" : undefined}
            >
              {page.label}
            </span>
          ))}
        </div>
        <div className={s.feed} data-part="feed">
          {APP.groups.map((group) => (
            <p key={group.name} className={s.row} data-roomy={group.roomy ? "" : undefined}>
              <i className={s.mark}>{group.name[0]}</i>
              <span className={s.who}>
                <b>{group.name}</b>
                <span>{group.members}</span>
              </span>
              <Glyph name="more" />
            </p>
          ))}
        </div>
        {/* The menu down the left, and the column down the right. */}
        <div className={s.side} data-part="side">
          <div className={s.menu}>
            {APP.menu.map((item) => (
              <span
                key={item.label}
                className={s.item}
                data-on={item.on ? "" : undefined}
                data-roomy={item.roomy ? "" : undefined}
              >
                <Glyph name={item.label} />
                <span className={s.label}>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
        <div className={s.rail} data-part="rail">
          <span className={s.action}>{APP.action}</span>
          <p className={s.lede}>{APP.suggested}</p>
          {APP.suggestions.map((group) => (
            <p key={group.name} className={s.pick}>
              <i className={s.mark}>{group.name[0]}</i>
              <span className={s.who}>
                <b>{group.name}</b>
                <span>{group.members}</span>
              </span>
            </p>
          ))}
        </div>
      </div>
      {/* The copies of the window's inside that bend, which the script makes. */}
      <div className={s.warp} data-box="warp" aria-hidden="true" />
      <svg className={s.rim} aria-hidden="true">
        <path className={s.whole} data-box="rim" />
        <g className={s.shards}>
          {CUTS.map((cut) => (
            <path key={cut} data-box="shard" />
          ))}
        </g>
      </svg>
      {/* The cracks are a drawing of their own: they show against whatever is under them. */}
      <svg className={s.cracks} aria-hidden="true">
        {CUTS.map((cut) => (
          <path key={cut} data-box="crack" />
        ))}
      </svg>
    </div>
  );
}

// The app's small line icons, drawn on a 16 by 16 grid in the color of the
// words beside them.
const GLYPHS: Record<string, string> = {
  search: "M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9ZM10.3 10.3 14 14",
  bell: "M4 11.5V7.2a4 4 0 0 1 8 0v4.3l1.3 1.3H2.7ZM6.6 14.5h2.8",
  Home: "M2.5 7.4 8 2.8l5.5 4.6v6.1H10V10H6v3.5H2.5Z",
  Messages: "M2.5 3h11v8H7.2L4.5 13.6V11h-2Z",
  Groups:
    "M5.6 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10.6 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM1.8 13c.4-2.2 1.8-3.4 3.8-3.4s3.4 1.2 3.8 3.4M7.4 10.2c.8-.4 1.9-.6 3.2-.6 2 0 3.4 1.2 3.8 3.4",
  Events: "M2.5 3.5h11v10h-11ZM2.5 6.8h11M5.5 1.8v3M10.5 1.8v3",
  Settings:
    "M8 5.6a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8ZM8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
};

function Glyph({ name }: { name: string }) {
  return (
    <svg className={s.glyph} viewBox="0 0 16 16" aria-hidden="true">
      <path d={GLYPHS[name]} />
    </svg>
  );
}
