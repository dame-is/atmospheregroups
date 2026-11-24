"use client";

import bo from "../breakout/breakout.module.css";
import { flex } from "../breakout/fonts";
import s from "./liftoff.module.css";
import { Move } from "./Parts";

// Moving day, "Change hosts. Keep everyone.", lent to a page outside the
// landing page. It was the landing page's fourth part until 2026-11-24, when
// Dame took it off for the launch and moved it to the community organizers'
// page (src/components/audience/AudiencePage.tsx), which isn't part of the
// launch either, so it's kept for later. The part still reads Liftoff's tokens
// and type, so it brings them with it: Breakout's root and Liftoff's, on a
// div here rather than the landing page's main (liftoff.module.css). `next` is
// the id of the section after it, which its way on in the corner goes to.
export function MovingDay({ next }: { next: string }) {
  return (
    <div className={`${flex.variable} ${bo.root} ${s.root} ${s.lent}`}>
      <Move next={next} />
    </div>
  );
}
