"use client";

import { useEffect, useRef, useState } from "react";
import { Box, openingVars } from "./Opening";
import s from "./opening.module.css";
import { prefersReducedMotion, setVars } from "./useScene";

// The opening, playing on its own. The word pushes against the walls of the
// box twice, then breaks out: nothing here waits for a scroll. The button
// puts the group back in the box and lets it out again; while it's shut in,
// the word keeps pushing. With reduced motion it starts outside and the
// button switches between the two without moving anything.

// Timings, in ms. The box sits still for a moment, the word pushes twice with
// a short rest between, and then it's on its way out. Once it has been put
// back, it waits longer between pushes.
const HOLD_MS = 500;
const PUSH_MS = 900;
const REST_MS = 350;
const WAIT_MS = 1700;
const OUT_MS = 3200;
const BACK_MS = 1500;
// How far a push gets, as a share of the full stretch: the first, then the
// rest. That's for a wide screen, where the word ends at the widest the
// typeface goes (151). On a phone it ends narrower, so the same share moves
// it less, and a push is scaled up to make up for it.
const PUSH = [0.09, 0.15];
const WIDEST = 151;
const NARROWEST = 25;
// The slice of the scrolled timeline that has something moving in it.
const FROM = 0.06;
const TO = 0.88;

export function OpeningPlays() {
  const ref = useRef<HTMLElement>(null);
  const [out, setOut] = useState(false);
  // What the loop reads: where the group is headed, and a way to wake the loop.
  const target = useRef(0);
  const wake = useRef(() => {});

  useEffect(() => {
    const el = ref.current;
    const stage = el?.firstElementChild;
    if (!el || !stage) return;
    const reduced = prefersReducedMotion();

    let at = 0; // how far out the group is, 0 to 1
    let push = 0; // how hard the word is pushing right now
    let idle = -HOLD_MS; // ms into the current push; below 0 is the pause before it
    let pushes = 0;
    let reach = 0; // how far the current push gets
    let auto = !reduced; // playing by itself, until the button is used
    let ready = false; // the typeface is in
    let gone = false;
    let seen = true;
    let raf = 0;
    let last = 0;

    const draw = () => {
      const vars = openingVars(FROM + (TO - FROM) * at);
      vars["--stretch"] = push + (1 - push) * vars["--stretch"];
      setVars(el, vars);
    };

    const step = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const goal = target.current;

      if (at !== goal) {
        // On the way out or the way back. A push in progress eases off.
        const d = dt / (goal ? OUT_MS : BACK_MS);
        at = goal ? Math.min(1, at + d) : Math.max(0, at - d);
        push = Math.max(0, push - dt / 1500);
        reach = 0;
        if (at === 0) idle = -WAIT_MS / 2;
      } else if (at === 0) {
        // Shut in: push, pause, push.
        idle += dt;
        if (idle >= PUSH_MS) {
          pushes += 1;
          push = 0;
          reach = 0;
          idle = -(auto ? REST_MS : WAIT_MS);
          if (auto && pushes >= PUSH.length) {
            auto = false;
            target.current = 1;
            setOut(true);
          }
        } else if (idle > 0) {
          if (!reach) {
            const end = Number.parseFloat(getComputedStyle(stage).getPropertyValue("--wEnd"));
            const span = Math.max(40, (end || WIDEST) - NARROWEST);
            // Most of the way to the same ground: all of it bulges a small box too far.
            const gain = 1 + 0.55 * ((WIDEST - NARROWEST) / span - 1);
            reach = PUSH[Math.min(pushes, PUSH.length - 1)] * gain;
          }
          push = reach * Math.sin((Math.PI * idle) / PUSH_MS) ** 2;
        }
      }
      draw();

      // Out and still, there's nothing left to do. Shut in but off screen, it waits.
      if (at !== target.current || (at === 0 && seen)) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        last = 0;
      }
    };
    const start = () => {
      if (ready && !gone && !raf) raf = requestAnimationFrame(step);
    };

    wake.current = () => {
      auto = false;
      if (reduced) {
        at = target.current;
        draw();
      } else start();
    };

    if (reduced) {
      // Outside from the start, as the CSS already shows it.
      target.current = 1;
      at = 1;
      setOut(true);
      draw();
      return;
    }

    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    io.observe(el);
    // Wait for the typeface, but not for long, so the letters don't jump mid-push.
    const begin = () => {
      ready = true;
      start();
    };
    const timer = window.setTimeout(begin, 1200);
    document.fonts?.ready.then(begin);

    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      cancelAnimationFrame(raf);
      // A late font promise finds nothing to start.
      gone = true;
    };
  }, []);

  const toggle = () => {
    const next = !out;
    setOut(next);
    target.current = next ? 1 : 0;
    wake.current();
  };

  return (
    <section ref={ref} id="bo-top" className={s.opening} aria-labelledby="bo-title" data-plays>
      <div className={s.stage}>
        <Box />
        <div className={s.controls}>
          <button type="button" className={s.toggle} onClick={toggle}>
            {out ? "Put it back" : "Let it out"}
            <Corner outward={!out} />
          </button>
          <a className={s.down} href="#bo-more" aria-label="Go to the next part of the page">
            <Down />
          </a>
        </div>
      </div>
    </section>
  );
}

// An arrow out of the corner of a box, or back into it.
function Corner({ outward }: { outward: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={outward ? "M3.5 12.5 12 4M6 4h6v6" : "M12.5 3.5 4 12M4 6v6h6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function Down() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M8 2.5v10M3.8 8.5 8 12.7l4.2-4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
