"use client";

import { useEffect, useRef, useState } from "react";
import { Squad } from "@/components/landing/Squad";
import { Breath } from "@/components/motion/Breath";
import s from "./bring.module.css";
import { BRING } from "./copy";
import lo from "./liftoff.module.css";
import { Onward } from "./Onward";
import { STEPS, startShare } from "./start";

// Bring, the part for app makers: its title and lede beside an app that opens empty until Nia
// signs in and her groups come into it (Squad.tsx), the same three groups as in Surf's windows.
// Squad's `on` has to match the section's background, the field, in bring.module.css.
export function Bring({ next }: { next: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // The title (Breath) and the picture play once, when the part covers a third of the screen,
    // or at once if its top is above the middle of the screen at load. With reduced motion both
    // show their end; without scripts they play as the page opens.
    if (root.getBoundingClientRect().top < window.innerHeight * 0.5) setPlay(true);
    // IntersectionObserver may batch entries, oldest first; the last is current.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        // Still observed after it plays, so Squad's looping motion rests off screen (`away`).
        setAway(!entry.isIntersecting);
        if (entry.intersectionRatio >= startShare(root)) setPlay(true);
      },
      // A part that only touches the viewport's edge, as after its Onward link, isn't in view.
      { threshold: STEPS, rootMargin: "-1px 0px" },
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
      <Squad className={s.picture} held={!play} away={away} on="field" />
      <Onward to={next} className={lo.corner} />
    </section>
  );
}
