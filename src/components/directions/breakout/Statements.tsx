"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import shared from "./breakout.module.css";
import { Letters } from "./Letters";
import s from "./statements.module.css";
import { easeInOut, easeOut, setVars, span, useScene } from "./useScene";

// Three statements, each with its own type behavior: a wave of weight, a
// line that travels sideways past streaming app names, and a table of
// numbers that count up and widen into place.

export function Once() {
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, { "--w": span(p, 0.08, 0.78), "--note": easeOut(span(p, 0.7, 0.9)) });
  });
  const made = ["Account", "Members", "Roles", "Rules"];

  return (
    <section ref={ref} className={s.once} data-section="1" aria-labelledby="bo-once">
      <div className={s.stage}>
        <p className={shared.kicker}>
          <b>§ 02</b>
          <span>Make it once</span>
        </p>
        <h2 id="bo-once" className={s.onceType} aria-label="Make it once.">
          <span className={s.line} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="MAKE" className={s.wl} />
            </span>{" "}
            <span className={s.wd}>
              <Letters text="IT" className={s.wl} from={5} />
            </span>
          </span>
          <span className={s.line} aria-hidden="true">
            <span className={s.wd}>
              <Letters text="ONCE" className={s.wl} from={7} />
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
const CARRIED = ["Riverside Book Club", "214 members", "3 roles", "1 account"];

function Band({ items, tone }: { items: string[]; tone: "ink" | "signal" }) {
  // Four copies: two identical halves, so the loop is seamless at -50%.
  return (
    <div className={`${s.band} ${tone === "ink" ? s.bandInk : s.bandSignal}`} aria-hidden="true">
      <div className={s.drift}>
        <div className={s.track}>
          {["a", "b", "c", "d"].flatMap((copy) =>
            items.map((item) => (
              <span key={copy + item} className={s.item}>
                {item}
                <i className={s.sep} />
              </span>
            )),
          )}
        </div>
      </div>
    </div>
  );
}

export function Anywhere() {
  // The line leans into the direction of travel, harder the faster you
  // scroll, and settles upright when you stop.
  const lean = useRef({ v: 0, y: 0, t: 0, frame: 0 });
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    setVars(el, { "--a": easeInOut(span(p, 0.04, 0.92)), "--b": p });
    const st = lean.current;
    const now = performance.now();
    const y = window.scrollY;
    const speed = st.t ? (y - st.y) / Math.max(16, now - st.t) : 0;
    st.y = y;
    st.t = now;
    st.v += (Math.max(-1, Math.min(1, speed / 3)) - st.v) * 0.35;
    if (!st.frame) {
      const settle = () => {
        st.v *= 0.86;
        if (Math.abs(st.v) < 0.003) st.v = 0;
        el.style.setProperty("--lean", st.v.toFixed(3));
        st.frame = st.v ? requestAnimationFrame(settle) : 0;
      };
      st.frame = requestAnimationFrame(settle);
    }
  });

  // Only run the marquees while the section is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-live", e.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(lean.current.frame);
    };
  }, [ref]);

  return (
    <section ref={ref} className={s.any} data-section="2" aria-labelledby="bo-any">
      <div className={s.stage}>
        <p className={shared.kicker}>
          <b>§ 03</b>
          <span>Take it anywhere</span>
        </p>
        <div className={s.anyMid}>
          <Band items={APPS} tone="ink" />
          <h2 id="bo-any" className={s.anyType}>
            <span className={s.anyLine}>Take it anywhere.</span>
          </h2>
          <Band items={CARRIED} tone="signal" />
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
  { n: "1", unit: "group", note: "Riverside Book Club" },
  { n: "3", unit: "roles", note: "Owner, moderator, member" },
  { n: "214", unit: "members", note: "Nobody joins twice" },
  { n: "Every", unit: "app", note: "That supports the standard" },
];

export function Numbers() {
  const count = useRef<HTMLSpanElement>(null);
  const ref = useScene<HTMLElement>("sticky", (p, el) => {
    const n = span(p, 0.04, 0.9);
    setVars(el, { "--n": n });
    // Row 3 counts its members up as it lands.
    const r = easeOut(Math.min(1, Math.max(0, (n - 2 * 0.22) / 0.3)));
    if (count.current) count.current.textContent = String(Math.round(214 * r));
  });

  return (
    <section ref={ref} className={s.nums} data-section="3" aria-labelledby="bo-nums">
      <div className={s.stage}>
        <p className={shared.kicker}>
          <b>§ 04</b>
          <span>Members and roles come along</span>
        </p>
        <h2 id="bo-nums" className={shared.srOnly}>
          One group. Three roles. 214 members. Every app.
        </h2>
        <ol className={s.table} aria-hidden="true">
          {ROWS.map((row, k) => (
            <li key={row.unit} style={{ "--k": k } as CSSProperties}>
              <span className={s.num} ref={row.n === "214" ? count : undefined}>
                {row.n}
              </span>
              <span className={s.unit}>{row.unit}.</span>
              <span className={s.rowNote}>{row.note}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
