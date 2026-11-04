"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import shared from "./breakout.module.css";
import s from "./ending.module.css";
import { easeInOut, setVars, span, useScene } from "./useScene";

// § 06: the name of the thing, set in outline, filling in from the ground up
// as you reach the bottom of the page. Each line is sized to the full width.

const WIDE = [
  { text: "The open", em: 6.82 },
  { text: "Social web", em: 8.63 },
];
const NARROW = [
  { text: "The", em: 2.68 },
  { text: "Open", em: 3.77 },
  { text: "Social", em: 5.13 },
  { text: "Web", em: 3.12 },
];

function Lines({ lines, className }: { lines: typeof WIDE; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {lines.map((l, i) => (
        <span
          key={l.text}
          className={s.row}
          style={{ "--em": l.em, "--j": i / Math.max(1, lines.length - 1) } as CSSProperties}
        >
          <span className={s.outline}>{l.text}</span>
          <span className={s.fill}>{l.text}</span>
        </span>
      ))}
    </span>
  );
}

export function Ending() {
  const ref = useScene<HTMLElement>("end", (p, el) => {
    setVars(el, { "--f": easeInOut(span(p, 0.25, 0.97)) });
  });

  return (
    <section ref={ref} className={s.end} data-section="5" aria-labelledby="bo-end">
      <div className={s.top}>
        <p className={shared.kicker}>
          <b>§ 06</b>
          <span>The standard</span>
        </p>
        <p className={s.lede}>
          Open Social is a proposed open standard for groups on atproto. Read it, build on it, tell
          us what's missing.
        </p>
      </div>

      <h2 id="bo-end" className={s.type} aria-label="The open social web">
        <Lines lines={WIDE} className={s.wide} />
        <Lines lines={NARROW} className={s.narrow} />
      </h2>

      <ul className={s.links}>
        <li>
          <Link href="/docs/">
            <span className={s.n}>A</span>
            <span className={s.label}>Read the spec</span>
            <span className={s.where}>/docs/</span>
            <span className={s.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
        <li>
          <Link href="/reference/lexicons/">
            <span className={s.n}>B</span>
            <span className={s.label}>Browse the lexicons</span>
            <span className={s.where}>group.opensocial.*</span>
            <span className={s.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      </ul>

      <footer className={s.foot}>
        <span>opensocial.group</span>
        <span>A layout sketch. All copy is placeholder.</span>
        <a href="#bo-title">Back to the top ↑</a>
      </footer>
    </section>
  );
}
