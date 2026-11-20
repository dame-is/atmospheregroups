import { BOX } from "../breakout/copy";
import { Letters } from "../breakout/Letters";
import s from "./box.module.css";
import { APP } from "./copy";
import { CUTS } from "./pressure";

// Liftoff's box: FriendCorp's app, drawn as a window, with the word shut in
// it and the sky and the field that open out behind it. A bar across the top
// has the app's name, and under it are the tabs, the group's own first. The
// word fills the rest, nearly as big as it will be, and it has something on
// every side of it: the group's cover picture over it, somewhere to write
// under it, the app's menu down the left and the page's actions down the
// right, each as plain as it can be and still be what it is. It's an ordinary
// app with nothing wrong in it, only too small: the word grows and crushes
// all of them against the window's sides, flatter with every shove, and then
// pushes the window out (pressure.ts). Like the site, nothing in it has
// rounded corners.
//
// Where Breakout's box is opened, this one bursts. So its outline is one
// drawing: it swells as one, cracks, and breaks into the pieces drawn here.
// Everything in the window bends with it. For that the script keeps copies of
// the window's inside, cut into a grid of tiles, and maps each tile onto the
// shape the window has where it stands. Until the script is running a plain
// frame stands in for the window, and without scripts the group is shown
// already out.
//
// Everything pressure.ts moves or measures is marked: with data-box what it
// finds, with data-row each bar of the window's inside, with data-side what
// in a bar keeps to the start or the end of it, and with data-part what's
// round the word. The names in the top bar and the first tab and the word
// are Breakout's (its copy.ts). What else is written in the app is Liftoff's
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
          <span className={s.group} data-side="start">
            <span className={s.tab} data-on="">
              {BOX.group}
            </span>
            {APP.tabs.map((tab) => (
              <span key={tab} className={s.tab}>
                {tab}
              </span>
            ))}
          </span>
        </div>
        {/* Over the word, the group's cover picture, and under it somewhere
            to write. */}
        <div className={s.cover} data-part="cover">
          <Glyph name="picture" />
        </div>
        <div className={s.write} data-part="write">
          <span className={s.input}>{APP.write}</span>
          <span className={s.post}>{APP.post}</span>
        </div>
        {/* Down the left, the app's menu, and down the right, the page's
            actions. */}
        <div className={s.side} data-part="side">
          {APP.menu.map((item) => (
            <span key={item.glyph} className={s.icon} data-on={item.on ? "" : undefined}>
              <Glyph name={item.glyph} />
            </span>
          ))}
        </div>
        <div className={s.rail} data-part="rail">
          {APP.actions.map((glyph) => (
            <span key={glyph} className={s.icon}>
              <Glyph name={glyph} />
            </span>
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

// The app's line icons, drawn on a 16 by 16 grid in the color of what's
// beside them.
const GLYPHS: Record<string, string> = {
  home: "M2.5 7.4 8 2.8l5.5 4.6v6.1H10V10H6v3.5H2.5Z",
  chat: "M2.5 3h11v8H7.2L4.5 13.6V11h-2Z",
  people:
    "M5.6 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10.6 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM1.8 13c.4-2.2 1.8-3.4 3.8-3.4s3.4 1.2 3.8 3.4M7.4 10.2c.8-.4 1.9-.6 3.2-.6 2 0 3.4 1.2 3.8 3.4",
  calendar: "M2.5 3.5h11v10h-11ZM2.5 6.8h11M5.5 1.8v3M10.5 1.8v3",
  plus: "M8 3v10M3 8h10",
  share: "M8 2.5v7.5M5 5.5l3-3 3 3M3 8.5v5h10v-5",
  bell: "M4 11.5V7.2a4 4 0 0 1 8 0v4.3l1.3 1.3H2.7ZM6.6 14.5h2.8",
  picture: "M2 3h12v10H2ZM2 11l3.5-3.5 3 3 2-2L14 12M10.5 6.2h.01",
};

function Glyph({ name }: { name: string }) {
  return (
    <svg className={s.glyph} viewBox="0 0 16 16" aria-hidden="true">
      <path d={GLYPHS[name]} />
    </svg>
  );
}
