import s from "./box.module.css";
import { BANDS, BOX, POPUPS, SMALL_PRINT, TABS } from "./copy";
import { Letters } from "./Letters";
import { CUTS } from "./pressure";

// The hatching on an ad space: 45° lines, 5px apart measured across them, covering more than
// an ad space is ever wide (at most 15em, under 200px), here and in Itself's slider.
export const HATCH = Array.from(
  { length: 56 },
  (_, i) => `M${(i * 5 * Math.SQRT2 - 40).toFixed(2)} 0l40 40`,
).join("");

// Liftoff's box: FriendCorp's app drawn as a window with the word shut in it, and the sky and
// field that open out behind it. pressure.ts animates and bursts it. The wording is in copy.ts,
// apart from the word itself.
//
// The outline is one SVG path so it can swell, crack and break into the shards drawn here. The
// window's inside can't bend, so pressure.ts shows copies of it cut into upright strips (.warp)
// and leans each strip to the curve. Until the script runs, a plain frame (.inside) stands in,
// and without scripts the group is shown already out.
//
// pressure.ts finds what it reads and moves by data attributes: data-box for single elements,
// data-row for each bar of the inside, data-side for what keeps to a bar's start or end as the
// side bows, data-ad for each ad space, and data-fit for text it sizes to the window. A small
// box hides what's marked data-roomy.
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
              key={band.look === "ad" ? `ad ${BANDS.indexOf(band)}` : band.text}
              className={s.band}
              data-box="band"
              data-look={band.look}
              data-roomy={band.roomy ? "" : undefined}
            >
              {band.look === "ad" ? (
                // Only ad spaces. data-ad is "<band> <space>", the key pressure.ts animates.
                <span className={s.ads} data-side="start" data-fit="">
                  {Array.from({ length: band.spaces }, (_, k) => `${BANDS.indexOf(band)} ${k}`).map(
                    (place) => (
                      <span key={place} className={s.ad} data-ad={place}>
                        <svg className={s.hatch} aria-hidden="true">
                          <path d={HATCH} />
                        </svg>
                        <span className={s.mark}>Ad</span>
                      </span>
                    ),
                  )}
                </span>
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
        {/* The first line of small print is the lowest too. */}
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
      {/* pressure.ts fills this with the bent copies of the window's inside. */}
      <div className={s.warp} data-box="warp" aria-hidden="true" />
      <svg className={s.rim} aria-hidden="true">
        <path className={s.whole} data-box="rim" />
        <g className={s.shards}>
          {CUTS.map((cut) => (
            <path key={cut} data-box="shard" />
          ))}
        </g>
      </svg>
      {/* A layer of their own, so the cracks can blend against whatever is under them. */}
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
