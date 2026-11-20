import { BOX } from "../breakout/copy";
import { Letters } from "../breakout/Letters";
import s from "./box.module.css";
import { BANDS, POPUPS, SMALL_PRINT, TABS } from "./copy";
import { CUTS } from "./pressure";

// The hatching on an ad space: lines from top left to bottom right, 5px
// apart measured across them, over more room than an ad space ever has.
// They're drawn as lines and not as a CSS gradient, because the window's
// inside is shown in strips (pressure.ts), and in at least one browser a
// gradient came out of step from one strip to the next, with a dark line
// where two met.
const HATCH = Array.from(
  { length: 24 },
  (_, i) => `M${(i * 5 * Math.SQRT2 - 40).toFixed(2)} 0l40 40`,
).join("");

// Liftoff's box: FriendCorp's app, drawn as a window, with the word shut in
// it and the sky and the field that open out behind it. A bar across the top
// has the app's name, and under it are the tabs, the group's own first. What
// FriendCorp adds to the app goes in round the word: bands that come down
// from under the tabs, pop-ups over the window, and small print that comes up
// in the bar along the bottom (copy.ts).
//
// Where Breakout's box is opened, this one bursts (pressure.ts). So its
// outline is one drawing: it swells as one, cracks, and breaks into the
// pieces drawn here. Everything in the window bends with it. For that the
// script keeps copies of the window's inside, cut into upright strips, and
// leans each strip to the curve where it stands. Until the script is running
// a plain frame stands in for the window, and without scripts the group is
// shown already out.
//
// Everything pressure.ts moves or measures is marked: with data-box what it
// finds, with data-row each bar of the window's inside, with data-side what
// in a bar keeps to the start or the end of it as the side bows, and with
// data-ad each ad space that pops in on an ad. What
// a small box has no room for is marked data-roomy (copy.ts). The names
// in the top bar and the word are Breakout's (its copy.ts). The rest of the
// wording is Liftoff's (copy.ts).
export function Box() {
  return (
    <div className={s.box} data-box="box">
      <div className={s.sky} aria-hidden="true" />
      <div className={s.field} aria-hidden="true" />
      <i className={s.probe} data-box="probe" aria-hidden="true" />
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
            {TABS.map((tab) => (
              <span key={tab} className={s.tab} data-tab={tab}>
                {tab}
              </span>
            ))}
          </span>
        </div>
        {/* The first band is the lowest, so they go in back to front. */}
        <div className={s.bands} data-row="bands">
          {[...BANDS].reverse().map((band) => (
            <p
              key={band.text}
              className={s.band}
              data-box="band"
              data-look={band.look}
              data-roomy={band.roomy ? "" : undefined}
            >
              {band.look === "ad" ? (
                <>
                  <span className={s.label} data-side="start">
                    {band.text}
                  </span>
                  {/* The ad spaces that pop in at its end. Each is marked
                      with its band and its place, for the script. */}
                  <span className={s.ads} data-side="end" data-fit="">
                    {Array.from(
                      { length: band.spaces ?? 0 },
                      (_, k) => `${BANDS.indexOf(band)} ${k}`,
                    ).map((place) => (
                      <span key={place} className={s.ad} data-ad={place}>
                        <svg className={s.hatch} aria-hidden="true">
                          <path d={HATCH} />
                        </svg>
                        <span className={s.mark}>Ad</span>
                      </span>
                    ))}
                  </span>
                </>
              ) : (
                <>
                  <span className={s.text} data-side="start" data-fit="">
                    {band.text}
                  </span>
                  {band.action ? (
                    <b className={s.action} data-side="end">
                      {band.action}
                    </b>
                  ) : null}
                </>
              )}
            </p>
          ))}
        </div>
        {/* And so is the first line of small print. */}
        <div className={s.floor} data-row="floor">
          <div className={s.more} data-side="start">
            {[...SMALL_PRINT].reverse().map((line) => (
              <p key={line.text} data-box="line" data-roomy={line.roomy ? "" : undefined}>
                {line.text}
              </p>
            ))}
          </div>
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
      {POPUPS.map((popup) => (
        <p
          key={popup.text}
          className={s.notice}
          data-box="notice"
          data-roomy={popup.roomy ? "" : undefined}
          aria-hidden="true"
        >
          {popup.text}
          {popup.action ? <b>{popup.action}</b> : null}
        </p>
      ))}
    </div>
  );
}
