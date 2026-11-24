"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Stamp } from "@/components/projects/Screen";
import { CopyPrompt } from "@/components/prompt/CopyPrompt";
import { COPY, NAME } from "@/components/prompt/words";
import { landingPlaces } from "@/content/projects";
import { SPEC_HREF } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./ending.module.css";
import { easeInOut, setVars, span, useScene } from "./useScene";

// The name of the thing, set in outline, filling in from the ground up as you
// reach the bottom of the page, or by itself once it's in view with `plays`:
// the first line with the sky and the second with the field. Each line is
// sized to the full width: `em` is its width at full stretch, in em, measured
// in a browser, so a change to the name (src/lib/site.ts) means measuring it
// again. A line with a descender (the p in each word) keeps room under it, so
// it doesn't run into the line or the rule below.

interface Line {
  text: string;
  em: number;
  descends?: boolean;
}

const LINES: Line[] = [
  { text: "Atmosphere", em: 8.25, descends: true },
  { text: "Groups", em: 4.92, descends: true },
];

function Lines({ lines }: { lines: Line[] }) {
  return (
    <span className={s.lines} aria-hidden="true">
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

// The ways on. With `prompt` (Liftoff's), the first row copies the agent quick
// start (src/content/prompts.ts) for someone to paste into their AI app. Then
// the spec, whose lexicons are reached through it. It went to the docs until
// 2026-11-24, when the launch took them off the site (docs/hosting.md).
// With `projects` (Liftoff's too), the last goes to the projects,
// with a stamp-sized picture for each place the landing page has for them. With `top`
// (Liftoff's as well), that's the way back to the top, in place of the foot's
// link.
export function Ending({
  plays = false,
  projects = false,
  prompt,
  top,
}: {
  plays?: boolean;
  projects?: boolean;
  prompt?: string;
  top?: ReactNode;
}) {
  const places = landingPlaces();
  const stamps = places.shown.length + places.open.length;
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
    <section
      ref={ref}
      id="bo-end"
      className={s.end}
      aria-labelledby="bo-end-h"
      data-plays={plays || undefined}
    >
      <p className={s.lede}>
        {site.name} is an open spec for groups on atproto. Read it and tell us what's missing.
      </p>

      <h2 id="bo-end-h" className={s.type} aria-label={site.name} data-cue>
        <Lines lines={LINES} />
      </h2>

      <ul className={s.links}>
        {prompt ? (
          <li>
            <CopyPrompt
              text={prompt}
              label={COPY}
              copied={
                <>
                  <span className={s.label}>Copied</span>
                  <span className={s.where}>Now paste it into your AI app</span>
                  <span className={s.arrow}>
                    <Icon name="check" size={20} />
                  </span>
                </>
              }
            >
              <span className={s.label}>{NAME}</span>
              <span className={s.where}>A prompt to paste into any AI app</span>
              <span className={s.arrow}>
                <Icon name="copy" size={20} />
              </span>
            </CopyPrompt>
          </li>
        ) : null}
        <li>
          <Link href={SPEC_HREF}>
            <span className={s.label}>Read the spec</span>
            <span className={s.where}>The whole spec, and every lexicon it defines</span>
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
                {Array.from({ length: stamps }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of stamps
                  <Stamp key={i} ground={i % 2 ? "high" : "low"} />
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
        <span>{site.domain}</span>
        {top ? null : <a href="#bo-top">Back to the top ↑</a>}
      </footer>
      {top}
    </section>
  );
}
