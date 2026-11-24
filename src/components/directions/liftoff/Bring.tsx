"use client";

import { useEffect, useRef, useState } from "react";
import { Squad } from "@/components/audience/Squad";
import { Breath } from "@/components/motion/Breath";
import s from "./bring.module.css";
import { BRING } from "./copy";
import lo from "./liftoff.module.css";
import { Onward } from "./Onward";

// Just before the doors: the part for app makers, the opening of their page
// brought onto the landing page, since that page isn't part of the launch.
// Its title and lede are that page's (BRING in copy.ts), and so is the
// picture beside them, an app that opens empty until Nia signs in and her
// groups come into it (Squad.tsx). On ink, where its page has it on the
// sky: the parts round it are the paper of the same group in every app
// (EveryApp.tsx) and the doors' band of ink, which carries it on, and then
// the sky of the quick start, so no two colors meet. By night the ink is
// paper, as everywhere.
//
// The title lets its breath out (Breath.tsx) and the picture plays, once,
// when most of the part has scrolled into view, as the parts before it do.
// Until then both are held at their start. A part that's already on screen
// or above it when the page loads plays straight away. With reduced motion
// both are shown at their end, and without scripts they play as the page
// opens.
export function Bring({ next }: { next: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (root.getBoundingClientRect().top < window.innerHeight * 0.5) {
      setPlay(true);
      return;
    }
    // Most of it on screen, or most of the screen if it's taller than that.
    // The browser can hand over more than one change at a time, oldest
    // first, so it goes by the last one.
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        const share = Math.min(0.6, (0.6 * window.innerHeight) / Math.max(1, root.offsetHeight));
        if (entry.intersectionRatio >= share - 0.01) {
          setPlay(true);
          io.disconnect();
        }
      },
      { threshold: steps },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={rootRef}
      id="lo-bring"
      className={s.bring}
      data-play={play || undefined}
      aria-labelledby="lo-bring-h"
    >
      <div className={s.words}>
        <h2 id="lo-bring-h" className={s.title}>
          <Breath>{BRING.title}</Breath>
        </h2>
        <p className={s.lede}>{BRING.lede}</p>
      </div>
      <Squad className={s.picture} held={!play} />
      <Onward to={next} className={lo.corner} />
    </section>
  );
}
