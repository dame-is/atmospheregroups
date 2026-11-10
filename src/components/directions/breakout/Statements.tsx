"use client";

import type { CSSProperties } from "react";
import shared from "./breakout.module.css";
import { Letters } from "./Letters";
import s from "./statements.module.css";
import { easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// Three statements, each with its own type behavior: a wave of weight, a
// line that travels sideways past a band of app names, and a table of
// numbers that widen into place. With `plays`, a statement runs on a clock
// when its type, marked data-cue, is on screen; without, scrolling moves it
// along.

export function Once({ plays = false }: { plays?: boolean }) {
  const ref = useScene<HTMLElement>(
    plays ? "plays" : "sticky",
    (p, el) => {
      setVars(el, { "--w": span(p, 0.08, 0.78), "--note": easeOut(span(p, 0.7, 0.9)) });
    },
    2400,
  );
  const made = ["Account", "Members", "Roles", "Rules"];

  return (
    <section
      ref={ref}
      id="bo-more"
      className={s.once}
      aria-labelledby="bo-once"
      data-plays={plays || undefined}
    >
      <div className={s.stage}>
        <h2 id="bo-once" className={s.onceType} aria-label="Make it once." data-cue>
          <span className={s.line} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="Make" className={s.wl} />
            </span>{" "}
            <span className={s.wd}>
              <Letters text="it" className={s.wl} from={5} />
            </span>
          </span>
          <span className={`${s.line} ${s.low}`} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="once" className={s.wl} from={7} />
              <span className={`${s.wl} ${s.stop}`} style={{ "--i": 11 } as CSSProperties}>
                .
              </span>
            </span>
          </span>
        </h2>
        <div className={s.onceFoot}>
          <p className={s.note}>
            Start a group one time. It gets an account of its own, the way a person does.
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

// One band of app names. It never runs by itself: it moves as you scroll,
// against the line, or coasts to a stop when the statement plays.
function Band({ items }: { items: string[] }) {
  return (
    <span className={s.band} aria-hidden="true">
      <span className={s.drift}>
        {["a", "b", "c"].flatMap((copy) =>
          items.map((item) => (
            <span key={copy + item} className={s.item}>
              {item}
              <i className={s.sep} />
            </span>
          )),
        )}
      </span>
    </span>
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
            <span className={s.anyLine}>Take it anywhere.</span>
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

// The same statement, playing on its own. Nothing travels sideways as you
// scroll down: the line is set in two halves that come in from either side
// and stop where they can be read, with the app names between them.
export function AnywherePlays() {
  const ref = useScene<HTMLElement>(
    "plays",
    (p, el) => {
      setVars(el, {
        "--a": easeOut(span(p, 0, 0.55)),
        "--a2": easeOut(span(p, 0.2, 0.8)),
        "--b": easeOut(p),
      });
    },
    2600,
  );

  return (
    <section ref={ref} className={s.go} aria-labelledby="bo-any">
      <div className={s.stage}>
        <h2 id="bo-any" className={s.goType} aria-label="Take it anywhere." data-cue>
          <span className={`${s.goLine} ${s.goFirst}`} aria-hidden="true">
            Take it
          </span>
          <Band items={APPS} />
          <span className={`${s.goLine} ${s.goLast}`} aria-hidden="true">
            anywhere.
          </span>
        </h2>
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

export function Numbers({ plays = false }: { plays?: boolean }) {
  const ref = useScene<HTMLElement>(
    plays ? "plays" : "sticky",
    (p, el) => {
      setVars(el, { "--n": span(p, 0.04, 0.9) });
    },
    2800,
  );

  return (
    <section ref={ref} className={s.nums} aria-labelledby="bo-nums" data-plays={plays || undefined}>
      <div className={s.stage}>
        <h2 id="bo-nums" className={shared.srOnly}>
          One group. Three roles. 214 members. Every app.
        </h2>
        <ol className={s.table} aria-hidden="true" data-cue>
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
