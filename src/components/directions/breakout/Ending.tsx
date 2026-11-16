"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Stamp } from "@/components/projects/Screen";
import { PROJECTS } from "@/content/projects";
import s from "./ending.module.css";
import { easeInOut, setVars, span, useScene } from "./useScene";

// The name of the thing, set in outline, filling in from the ground up as you
// reach the bottom of the page, or by itself once it's in view with `plays`.
// Each line is sized to the full width: `em` is its width at full stretch, in
// em. A line with a descender (the p in open) keeps room under it so the next
// line doesn't run into it.

interface Line {
  text: string;
  em: number;
  descends?: boolean;
}

const WIDE: Line[] = [
  { text: "The open", em: 6.15, descends: true },
  { text: "social web", em: 7.15 },
];
const NARROW: Line[] = [
  { text: "The", em: 2.5 },
  { text: "open", em: 3.28, descends: true },
  { text: "social", em: 3.95 },
  { text: "web", em: 2.85 },
];

function Lines({ lines, className }: { lines: Line[]; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {lines.map((l, i) => (
        <span
          key={l.text}
          className={l.descends ? `${s.row} ${s.descends}` : s.row}
          style={{ "--em": l.em, "--j": i / Math.max(1, lines.length - 1) } as CSSProperties}
        >
          <span className={s.outline}>{l.text}</span>
          <span className={s.fill}>{l.text}</span>
        </span>
      ))}
    </span>
  );
}

// With `projects` (Liftoff's), a third way on goes to the projects, with a
// stamp-sized picture for each one the landing page shows.
export function Ending({
  plays = false,
  projects = false,
}: {
  plays?: boolean;
  projects?: boolean;
}) {
  const stamps = PROJECTS.filter((p) => p.landing).slice(0, 3);
  const ref = useScene<HTMLElement>(
    plays ? "plays" : "end",
    (p, el) => {
      // Scrolled, it waits until the type is well up the screen. Playing, it
      // only starts once the type is on screen, so it fills straight away.
      setVars(el, { "--f": easeInOut(plays ? p : span(p, 0.25, 0.97)) });
    },
    1800,
  );

  return (
    <section ref={ref} className={s.end} aria-labelledby="bo-end" data-plays={plays || undefined}>
      <p className={s.lede}>
        Open Social is a proposed open standard for groups on atproto. Read it and tell us what's
        missing.
      </p>

      <h2 id="bo-end" className={s.type} aria-label="The open social web" data-cue>
        <Lines lines={WIDE} className={s.wide} />
        <Lines lines={NARROW} className={s.narrow} />
      </h2>

      <ul className={s.links}>
        <li>
          <Link href="/docs/">
            <span className={s.label}>Read the spec</span>
            <span className={s.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
        <li>
          <Link href="/reference/lexicons/">
            <span className={s.label}>Browse the lexicons</span>
            <span className={s.where}>group.opensocial.*</span>
            <span className={s.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
        {projects && (
          <li>
            <Link href="/projects/">
              <span className={s.label}>See what's been built</span>
              <span className={`${s.where} ${s.stamps}`}>
                {stamps.map((p, i) => (
                  <Stamp key={p.name} ground={i % 2 ? "high" : "low"} />
                ))}
              </span>
              <span className={s.arrow} aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        )}
      </ul>

      <footer className={s.foot}>
        <span>opensocial.group</span>
        <span>A layout sketch. All copy is placeholder.</span>
        <a href="#bo-top">Back to the top ↑</a>
      </footer>
    </section>
  );
}
