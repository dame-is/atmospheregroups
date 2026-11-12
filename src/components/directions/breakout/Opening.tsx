"use client";

import shared from "./breakout.module.css";
import { Letters } from "./Letters";
import s from "./opening.module.css";
import { easeIn, easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// The group crammed into FriendCorp's box, letters squeezed to the narrowest
// width. The lid lifts, the floor drops, and the letters push the side walls
// out until the word stands on open ground. `p` is how far along that is, 0
// to 1; here scrolling sets it, and OpeningPlays runs it on a clock.
export function openingVars(p: number): Record<string, number> {
  return {
    "--lift": easeIn(span(p, 0.06, 0.3)),
    "--stretch": easeInOut(span(p, 0.12, 0.58)),
    "--fly": easeIn(span(p, 0.4, 0.66)),
    "--open": easeInOut(span(p, 0.5, 0.76)),
    // The letters turn from ink to paper as the sky closes in behind them.
    "--light": easeInOut(span(p, 0.655, 0.745)),
    "--cap": easeOut(span(p, 0.68, 0.88)),
  };
}

export function Opening() {
  const ref = useScene<HTMLElement>("sticky", (p, el) => setVars(el, openingVars(p)));

  // "Back to the top" points at the section, not the heading in its sticky
  // stage: a link to a stuck element scrolls to where it is stuck, not to 0.
  return (
    <section ref={ref} id="bo-top" className={s.opening} aria-labelledby="bo-title">
      <div className={s.stage}>
        <Box />
        <p className={s.cue} aria-hidden="true">
          <span>Scroll to open</span>
          <span className={s.arrow}>↓</span>
        </p>
      </div>
    </section>
  );
}

// What stands on the stage in both versions: the page's heading, the box with
// the word in it, and a caption for before and after.
export function Box() {
  return (
    <>
      <h1 id="bo-title" className={shared.srOnly}>
        Open Social. Groups, out of someone else's app and onto the open network.
      </h1>

      <Crate />

      <p className={`${s.caption} ${s.before}`}>
        Today a group lives inside one company's app, on that company's terms.
      </p>
      <p className={`${s.caption} ${s.after}`}>
        On Open Social, a group has its own account and its own home on an open network.
      </p>
    </>
  );
}

// FriendCorp's box with the word shut in it, and the sky and the field that
// come in behind it once it's open. It reads its sizes (--fs, --T and the
// rest) and how far open it is (--lift, --stretch and the rest) from whatever
// it stands in: here the stage in opening.module.css, and in Liftoff its own.
export function Crate() {
  return (
    <div className={s.wrap}>
      <div className={s.sky} aria-hidden="true" />
      <div className={s.field} aria-hidden="true" />
      <div className={s.inside} aria-hidden="true" />
      <div className={s.word} aria-hidden="true">
        <Letters text="Groups" className={s.l} />
      </div>
      <div className={s.top} aria-hidden="true">
        <span>FriendCorp</span>
        <span className={s.group}>Overdue Book Club</span>
      </div>
      <div className={s.bottom}>
        <p>
          © FriendCorp Inc. All rights reserved. Members may not leave. Posts, photos and member
          lists belong to FriendCorp. Export is not available.
        </p>
      </div>
      <div className={`${s.side} ${s.left}`} aria-hidden="true" />
      <div className={`${s.side} ${s.right}`} aria-hidden="true" />
    </div>
  );
}
