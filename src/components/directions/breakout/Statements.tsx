"use client";

import type { CSSProperties } from "react";
import shared from "./breakout.module.css";
import { BAND, ONCE, ROWS, ROWS_LINE, SURF, SURF_LINE, SURF_NOTE } from "./copy";
import { Letters } from "./Letters";
import s from "./statements.module.css";
import { easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// Three statements, each with its own type behavior: a wave of weight, a
// line that travels sideways past a band of app names, and a table of
// numbers that widen into place. With `plays`, a statement runs on a clock
// when its type, marked data-cue, is on screen; without, scrolling moves it
// along. The wording is in copy.ts.

export function Once({ plays = false }: { plays?: boolean }) {
  const ref = useScene<HTMLElement>(
    plays ? "plays" : "sticky",
    (p, el) => {
      setVars(el, { "--w": span(p, 0.08, 0.78), "--note": easeOut(span(p, 0.7, 0.9)) });
    },
    2400,
  );

  return (
    <section
      ref={ref}
      id="bo-more"
      className={s.once}
      aria-labelledby="bo-once"
      data-plays={plays || undefined}
    >
      <div className={s.stage}>
        <h2 id="bo-once" className={s.onceType} aria-label={ONCE.line} data-cue>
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
          <p className={s.note}>{ONCE.note}</p>
          <ul className={s.made} aria-label="What the group's account holds">
            {ONCE.made.map((m, i) => (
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
          <Band items={BAND} />
          <h2 id="bo-any" className={s.anyType}>
            <span className={s.anyLine}>{SURF_LINE}</span>
          </h2>
        </div>
        <p className={s.anyNote}>{SURF_NOTE}</p>
      </div>
    </section>
  );
}

// The same statement, playing on its own. Nothing travels sideways as you
// scroll down: the line is set in two halves, "Surf the web," and
// "together.", that come in from either side and stop where they can be
// read, with the app names between them. On a phone the first half takes two
// rows.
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
        <h2 id="bo-any" className={s.goType} aria-label={SURF_LINE} data-cue>
          <span className={`${s.goLine} ${s.goFirst}`} aria-hidden="true">
            <span className={s.goWord}>{SURF.lead}</span>{" "}
            <span className={s.goWord}>{SURF.rest}</span>
          </span>
          <Band items={BAND} />
          <span className={`${s.goLine} ${s.goLast}`} aria-hidden="true">
            {SURF.last}
          </span>
        </h2>
        <p className={s.anyNote}>{SURF_NOTE}</p>
      </div>
    </section>
  );
}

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
          {ROWS_LINE}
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
