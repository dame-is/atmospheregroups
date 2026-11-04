"use client";

import { useRef } from "react";
import shared from "./breakout.module.css";
import { COLUMNS } from "./columns";
import { Letters } from "./Letters";
import s from "./opening.module.css";
import { easeIn, easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// Fig. 1: the group crammed into FriendCorp's box, letters squeezed to the
// narrowest width. Scrolling lifts the lid, drops the floor, and the letters
// push the side walls out until the word stands on open ground.
export function Opening() {
  const dim = useRef<HTMLDivElement>(null);
  const dimLabel = useRef<HTMLSpanElement>(null);
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, {
      "--lift": easeIn(span(p, 0.06, 0.3)),
      "--stretch": easeInOut(span(p, 0.12, 0.58)),
      "--fly": easeIn(span(p, 0.4, 0.66)),
      "--open": easeInOut(span(p, 0.5, 0.76)),
      // The letters turn from ink to paper as the sky closes in behind them.
      "--light": easeInOut(span(p, 0.655, 0.745)),
      "--cap": easeOut(span(p, 0.68, 0.88)),
    });
    // The dimension line reads out how far apart the walls are. One read
    // per frame, after all the writes.
    if (dim.current && dimLabel.current && p < 0.8) {
      const w = Math.round(dim.current.getBoundingClientRect().width);
      dimLabel.current.textContent = `${w} px`;
    }
  });

  return (
    <section ref={ref} className={s.opening} data-section="0" aria-labelledby="bo-title">
      <div className={s.stage}>
        <h1 id="bo-title" className={shared.srOnly}>
          Open Social. Groups, out of someone else's app and onto the open network.
        </h1>

        <div className={s.cols} aria-hidden="true">
          {COLUMNS.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>

        <p className={`${s.fig} ${s.fig1}`}>
          <b>Fig. 1</b>
          <span>A group, inside FriendCorp</span>
        </p>
        <p className={`${s.fig} ${s.fig2}`} aria-hidden="true">
          <b>Fig. 2</b>
          <span>The same group, outside</span>
        </p>

        <div className={s.wrap}>
          <div className={s.sky} aria-hidden="true" />
          <div className={s.field} aria-hidden="true" />
          <div className={s.inside} aria-hidden="true" />
          <div className={s.word} aria-hidden="true">
            <Letters text="GROUPS" className={s.l} />
          </div>
          <div className={s.top} aria-hidden="true">
            <span>FriendCorp® Groups</span>
            <span>Riverside Book Club</span>
          </div>
          <div className={s.bottom}>
            <p>
              © FriendCorp Inc. All rights reserved. Members may not leave. Posts, photos and member
              lists belong to FriendCorp. Export is not available.
            </p>
          </div>
          <div className={s.dim} ref={dim} aria-hidden="true">
            <span ref={dimLabel}>Room to move</span>
          </div>
          <div className={`${s.side} ${s.left}`} aria-hidden="true">
            <span>Private property</span>
          </div>
          <div className={`${s.side} ${s.right}`} aria-hidden="true">
            <span>No exit</span>
          </div>
        </div>

        <p className={`${s.caption} ${s.before}`}>
          Today a group lives inside one company's app, on that company's terms.
        </p>
        <p className={`${s.caption} ${s.after}`}>
          On Open Social, a group has its own account and its own home on the open network.
        </p>

        <p className={s.cue} aria-hidden="true">
          <span>Scroll to open</span>
          <span className={s.arrow}>↓</span>
        </p>
      </div>
    </section>
  );
}
