"use client";

import type { CSSProperties } from "react";
import shared from "./breakout.module.css";
import { Letters } from "./Letters";
import s from "./statements.module.css";
import { easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// Three statements, each with its own type behavior: a wave of weight, a
// line that travels sideways past a band of app names, and a table of
// numbers that widen into place.

export function Once() {
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, { "--w": span(p, 0.08, 0.78), "--note": easeOut(span(p, 0.7, 0.9)) });
  });
  const made = ["Account", "Members", "Roles", "Rules"];

  return (
    <section ref={ref} className={s.once} aria-labelledby="bo-once">
      <div className={s.stage}>
        <h2 id="bo-once" className={s.onceType} aria-label="No more starting over.">
          <span className={s.line} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="No" className={s.wl} />
            </span>{" "}
            <span className={s.wd}>
              <Letters text="more" className={s.wl} from={3} />
            </span>
          </span>
          <span className={`${s.line} ${s.second}`} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="starting" className={s.wl} from={8} />
            </span>{" "}
            <span className={s.wd}>
              <Letters text="over" className={s.wl} from={17} />
              <span className={`${s.wl} ${s.stop}`} style={{ "--i": 21 } as CSSProperties}>
                .
              </span>
            </span>
          </span>
        </h2>
        <div className={s.onceFoot}>
          <p className={s.note}>
            When you make a group with Open Social, it's built to last. The group gets an account of
            its own that's controlled by its people, not by a platform.
          </p>
          <ul className={s.made} aria-label="What the group's account holds">
            {made.map((m, i) => (
              <li key={m} style={{ "--k": i } as CSSProperties}>
                <span>{m}</span>
                <span className={s.tick} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const APPS = ["Reading app", "Calendar", "Photos", "Chat", "Your own site", "Event signups"];

// One band of app names. It moves only as you scroll, against the line.
function Band({ items }: { items: string[] }) {
  return (
    <div className={s.band} aria-hidden="true">
      <div className={s.drift}>
        {["a", "b", "c"].flatMap((copy) =>
          items.map((item) => (
            <span key={copy + item} className={s.item}>
              {item}
              <i className={s.sep} />
            </span>
          )),
        )}
      </div>
    </div>
  );
}

export function Anywhere() {
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, { "--a": easeInOut(span(p, 0.04, 0.92)), "--b": p });
  });

  return (
    <section ref={ref} className={s.any} aria-labelledby="bo-any">
      <div className={s.stage}>
        <div className={s.anyMid}>
          <Band items={APPS} />
          <h2 id="bo-any" className={s.anyType}>
            <span className={s.anyLine}>Surf the web, together.</span>
          </h2>
        </div>
        <p className={s.anyNote}>
          The same group shows up in every app that supports the standard. Reading app, calendar,
          photos, chat, your own site.
        </p>
      </div>
    </section>
  );
}

const ROWS = [
  { n: "1", unit: "group", note: "Overdue Book Club" },
  { n: "3", unit: "roles", note: "Owner, moderator, member" },
  { n: "214", unit: "members", note: "Nobody joins twice" },
  { n: "Every", unit: "app", note: "That supports the standard" },
];

export function Numbers() {
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, { "--n": span(p, 0.04, 0.9) });
  });

  return (
    <section ref={ref} className={s.nums} aria-labelledby="bo-nums">
      <div className={s.stage}>
        <h2 id="bo-nums" className={shared.srOnly}>
          One group. Three roles. 214 members. Every app.
        </h2>
        <ol className={s.table} aria-hidden="true">
          {ROWS.map((row, k) => (
            <li key={row.unit} style={{ "--k": k } as CSSProperties}>
              <span className={s.num}>{row.n}</span>
              <span className={s.unit}>{row.unit}.</span>
              <span className={s.rowNote}>{row.note}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
