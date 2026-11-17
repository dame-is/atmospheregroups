"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { CHAPTERS, HUBS } from "./data";
import s from "./orbit.module.css";
import { type HubPoint, OrbitSim } from "./sim";

const LAST = CHAPTERS.length - 1;

// What the canvas shows in each chapter, for screen readers.
export const FIGURES = [
  "Nine groups packed into three closed boxes named FriendCorp, WhatChat and NextFence. Overdue Book Club is one of them, inside FriendCorp.",
  "The boxes break. Each group keeps its shape around its own account.",
  "Five apps orbit Overdue Book Club and link to it.",
  "Overdue Book Club moves from host A to host B with all its members.",
  "Twelve groups and six apps form one network, with a door for app makers by the apps and one for community organizers by the groups.",
];
const pad = (n: number) => String(n).padStart(2, "0");
// Chapters are numbered from 01 on the page.
export const num = (i: number) => pad(i + 1);

// The page is the network: a sticky canvas, with a scroll story in a narrow
// column beside it. Each chapter sets where the people on the canvas go.
export function Orbit() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const simRef = useRef<OrbitSim | null>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [hubs, setHubs] = useState<HubPoint[]>([]);
  const [people, setPeople] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !stage || !canvas) return;
    const cs = getComputedStyle(root);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sansVar = cs.getPropertyValue("--orbit-sans").trim();
    const sim = new OrbitSim(canvas, {
      sans: `${sansVar ? `${sansVar}, ` : ""}system-ui, sans-serif`,
      reduced,
      onInfo: (info) => {
        setHubs(info.hubs);
        setPeople(info.people);
      },
    });
    simRef.current = sim;

    let current = -1;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.6;
      let active = 0;
      let local = 0;
      stepRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= line) {
          active = i;
          local = Math.min(1, Math.max(0, (line - r.top) / r.height));
        }
      });
      const head = headRef.current;
      if (head) {
        const st = stage.getBoundingClientRect();
        const r = head.getBoundingClientRect();
        sim.setQuiet({ x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height });
        // On phones the walled gardens centre in the room above the opening's
        // text, measured from the top of the story so scrolling doesn't move it.
        const top = stage.parentElement?.getBoundingClientRect().top ?? st.top;
        sim.setFloor(CHAPTERS[0].scene, r.top - top);
      }
      sim.setScroll(CHAPTERS[active].scene, local);
      root.style.setProperty("--progress", String(Math.min(1, (active + local) / LAST)));
      if (active !== current) {
        current = active;
        setChapter(active);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    const ro = new ResizeObserver(() => {
      const r = stage.getBoundingClientRect();
      sim.resize(r.width, r.height);
      read();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(([entry]) => sim.setInView(entry.isIntersecting));
    io.observe(stage);

    const onVisibility = () => sim.setPageVisible(document.visibilityState === "visible");
    const local = (e: PointerEvent | MouseEvent) => {
      const r = stage.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      sim.pointerMove(x, y, e.pointerType === "touch");
    };
    const onLeave = () => sim.pointerLeave();
    const onClick = (e: MouseEvent) => {
      const [x, y] = local(e);
      sim.click(x, y);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    document.fonts?.ready.then(() => sim.setScroll(CHAPTERS[Math.max(0, current)].scene, 0));

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      sim.destroy();
      simRef.current = null;
    };
  }, []);

  const jump = (i: number) => {
    const el = stepRefs.current[i];
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top =
      i === 0
        ? 0
        : el.getBoundingClientRect().top +
          window.scrollY -
          window.innerHeight * 0.6 +
          el.offsetHeight * 0.5;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const hub = (i: number) => simRef.current?.setHubHover(i);
  const readout = CHAPTERS[chapter].readout.map(([k, v]) =>
    k === "People" && people ? ([k, String(people)] as const) : ([k, v] as const),
  );

  return (
    <div className={s.root} ref={rootRef} data-ch={chapter}>
      <div className={s.story}>
        <div className={s.stage} ref={stageRef}>
          <canvas
            ref={canvasRef}
            className={s.canvas}
            role="img"
            aria-label={`Diagram of people and groups. ${FIGURES[chapter]}`}
          />
          <div className={s.fade} aria-hidden="true" />

          <header className={s.mast}>
            <Link href="/" className={s.mark}>
              <Mark />
              <span>Atmospheric Groups</span>
            </Link>
            <span className={s.tag}>A proposed standard for groups on atproto</span>
            <span className={s.mstat} aria-hidden="true">
              {num(chapter)} / {num(LAST)}
            </span>
            <Link href="/docs/" className={s.docs}>
              Docs
            </Link>
          </header>
          <div className={s.mbar} aria-hidden="true">
            <span />
          </div>

          <nav className={s.rail} aria-label="Chapters">
            <span className={s.track} aria-hidden="true">
              <span />
            </span>
            {CHAPTERS.map((c, i) => (
              <button
                key={c.kicker}
                type="button"
                onClick={() => jump(i)}
                aria-current={chapter === i ? "step" : undefined}
              >
                <span className={s.railName}>{c.kicker}</span>
                <span className={s.railNum}>{num(i)}</span>
                <span className={s.tick} />
              </button>
            ))}
          </nav>

          <aside className={s.readout} aria-label="Figure notes">
            <p className={s.fig}>
              Fig. {num(chapter)} <span>{CHAPTERS[chapter].kicker}</span>
            </p>
            <dl>
              {readout.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className={s.hubs} data-on={chapter === LAST}>
            {HUBS.map((h, i) => {
              const p = hubs[i];
              return (
                <Link
                  key={h.href}
                  href={h.href}
                  className={s.hub}
                  data-side={p?.side ?? "right"}
                  style={
                    {
                      left: p ? `${p.x}px` : "-999px",
                      top: p ? `${p.y}px` : "-999px",
                      "--i": i,
                    } as CSSProperties
                  }
                  onMouseEnter={() => hub(i)}
                  onMouseLeave={() => hub(-1)}
                  onFocus={() => hub(i)}
                  onBlur={() => hub(-1)}
                >
                  <span className={s.hubLabel}>{h.label}</span>
                  <span className={s.hubPath}>{h.path}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className={s.steps}>
          <section
            className={s.intro}
            ref={(el) => {
              stepRefs.current[0] = el;
            }}
            data-step={0}
          >
            <div className={s.head} ref={headRef}>
              <h1 className={s.display}>{CHAPTERS[0].title}</h1>
              <p className={s.body}>{CHAPTERS[0].body}</p>
            </div>
            <p className={s.cue} aria-hidden="true">
              <span />
              Scroll
            </p>
          </section>

          {CHAPTERS.slice(1).map((c, j) => {
            const i = j + 1;
            return (
              <section
                key={c.kicker}
                className={s.step}
                data-step={i}
                data-active={chapter === i}
                data-past={i < chapter}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                aria-labelledby={`orbit-ch-${i}`}
              >
                <div className={s.stepInner}>
                  <p className={s.num} aria-hidden="true">
                    {num(i)}
                  </p>
                  <h2 className={c.big ? s.display : s.title} id={`orbit-ch-${i}`}>
                    {c.title}
                  </h2>
                  <p className={s.body}>{c.body}</p>
                  {i === LAST ? (
                    <p className={s.more}>
                      <Link href="/docs/">Read the docs</Link>
                      <Link href="/reference/lexicons/">Browse the lexicons</Link>
                    </p>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <footer className={s.foot}>
        <p className={s.footMark}>
          <Mark />
          Atmospheric Groups
        </p>
        <nav className={s.footLinks} aria-label="More">
          {HUBS.map((h) => (
            <Link key={h.href} href={h.href}>
              {h.label}
            </Link>
          ))}
          <Link href="/docs/">Docs</Link>
          <Link href="/reference/lexicons/">Lexicons</Link>
        </nav>
        <p className={s.footNote}>Draft copy for review. Groups and apps shown are made up.</p>
      </footer>
    </div>
  );
}

export function Mark() {
  return (
    <svg className={s.glyph} width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <ellipse
        cx="11"
        cy="11"
        rx="9.5"
        ry="4.4"
        transform="rotate(-28 11 11)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="11" cy="11" r="3.3" fill="var(--sky)" />
      <circle cx="19.3" cy="6.6" r="1.8" fill="currentColor" />
    </svg>
  );
}
