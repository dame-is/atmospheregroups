"use client";

import { useEffect, useRef, useState } from "react";
import { Squad } from "@/components/landing/Squad";
import { Breath } from "@/components/motion/Breath";
import s from "./bring.module.css";
import { BRING } from "./copy";
import lo from "./liftoff.module.css";
import { Onward } from "./Onward";
import { STEPS, startShare } from "./start";

// Just before Get started: the part for app makers, the opening of their page
// brought onto the landing page, since that page isn't part of the launch.
// Its title and lede are that page's (BRING in copy.ts), and so is the
// picture beside them, an app that opens empty until Nia signs in and her
// groups come into it (Squad.tsx). On the field, where its page has it on
// the sky: the part before it, "Surf the web, together.", is the deeper
// paper with the sky and the field in its windows, and the part after it is
// the paper of Get started. The same three groups are in that part's
// windows, drawn the same way (Surf.tsx). Until 2026-11-29 it was on ink, which by day was too dark and hid
// the grid's rules; Dame picked the field from mockups of the field, a light
// grey and a softer charcoal. The field stays the field by night, a little
// deeper, as in part three, and the picture's clouds are drawn for it.
//
// The title lets its breath out (Breath.tsx) and the picture plays, once,
// when a third of the screen has scrolled to it (start.ts), as the parts
// before it do.
// Until then both are held at their start. A part that's already on screen
// or above it when the page loads plays straight away. With reduced motion
// both are shown at their end, and without scripts they play as the page
// opens.
export function Bring({ next }: { next: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (root.getBoundingClientRect().top < window.innerHeight * 0.5) setPlay(true);
    // A third of the screen taken up by it (start.ts). The browser can hand
    // over more than one change at a time, oldest first, so it goes by the
    // last one.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        // Kept watching after it plays, so the endless moves rest off screen.
        setAway(!entry.isIntersecting);
        if (entry.intersectionRatio >= startShare(root)) setPlay(true);
      },
      // Touching the viewport's edge, as after its own next link, isn't in view.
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
