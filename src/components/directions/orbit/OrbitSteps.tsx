"use client";

import Link from "next/link";
import {
  type CSSProperties,
  type TouchEvent as ReactTouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AUDIENCES } from "@/content/audiences";
import { CHAPTERS, HUBS } from "./data";
import { FIGURES, Mark } from "./Orbit";
import s from "./orbit.module.css";
import { type HubPoint, OrbitSim } from "./sim";
import t from "./steps.module.css";

// Orbit, stepped: the same living diagram, but you move through it with
// chapter tabs, back and next, the arrow keys, or a swipe or tap on phones,
// instead of by scrolling. The story fits in one screen; the rest of the page
// scrolls normally. Each chapter has its own address (#walled-gardens), so a
// link can open straight onto it.

const LAST = CHAPTERS.length - 1;
const pad = (n: number) => String(n).padStart(2, "0");
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const SLUGS = CHAPTERS.map((c) => slug(c.kicker));
const TAB_LABELS = ["Open space", "Walled gardens", "Breakout", "Apps", "Moving", "Network"];

// The parts of a chapter that play out over time once it opens, in ms. In
// chapter 3 the apps arrive one by one; in chapter 4 the group travels from
// one host to the other. The scroll version ties these to scroll position.
const PLAY_MS = [0, 0, 0, 7000, 5000, 0];
// How long Play stays on a chapter before moving on.
const AUTO_MS = 6500;

function chapterFromHash(): number {
  const i = SLUGS.indexOf(window.location.hash.replace(/^#/, ""));
  return Math.max(i, 0);
}

export function OrbitSteps() {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<OrbitSim | null>(null);
  const reducedRef = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hubs, setHubs] = useState<HubPoint[]>([]);
  const [people, setPeople] = useState(0);

  // Moving by hand stops Play.
  const go = useCallback((i: number) => {
    setPlaying(false);
    setChapter(Math.max(0, Math.min(LAST, i)));
  }, []);
  const next = useCallback(() => setChapter((c) => Math.min(LAST, c + 1)), []);
  const back = useCallback(() => setChapter((c) => Math.max(0, c - 1)), []);

  // Keep dots out from under the first screen's headline.
  const measureQuiet = useCallback(() => {
    const sim = simRef.current;
    const stage = stageRef.current;
    const head = headRef.current;
    if (!sim || !stage) return;
    if (!head) {
      sim.setQuiet(null);
      return;
    }
    const st = stage.getBoundingClientRect();
    const r = head.getBoundingClientRect();
    sim.setQuiet({ x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height });
  }, []);

  // The diagram, set up once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up once; measureQuiet only reads refs
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const root = stage.parentElement ?? stage;
    const cs = getComputedStyle(root);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = reduced;
    const sansVar = cs.getPropertyValue("--orbit-sans").trim();
    const monoVar = cs.getPropertyValue("--orbit-mono").trim();
    const sim = new OrbitSim(canvas, {
      sans: `${sansVar ? `${sansVar}, ` : ""}system-ui, sans-serif`,
      mono: `${monoVar ? `${monoVar}, ` : ""}ui-monospace, monospace`,
      reduced,
      onInfo: (info) => {
        setHubs(info.hubs);
        setPeople(info.people);
      },
    });
    simRef.current = sim;

    const ro = new ResizeObserver(() => {
      const r = stage.getBoundingClientRect();
      sim.resize(r.width, r.height);
      measureQuiet();
    });
    ro.observe(stage);
    const io = new IntersectionObserver(([entry]) => sim.setInView(entry.isIntersecting));
    io.observe(stage);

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
    const onVisibility = () => sim.setPageVisible(document.visibilityState === "visible");
    const onHash = () => setChapter(chapterFromHash());

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("hashchange", onHash);
    setChapter(chapterFromHash());

    return () => {
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("hashchange", onHash);
      sim.destroy();
      simRef.current = null;
    };
  }, []);

  // Open a chapter: tell the diagram, play its timed part, update the address.
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    measureQuiet();
    const hash = chapter === 0 ? "" : `#${SLUGS[chapter]}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${hash}`);
    }
    const dur = reducedRef.current ? 0 : PLAY_MS[chapter];
    if (!dur) {
      sim.setScroll(chapter, 1);
      return;
    }
    sim.setScroll(chapter, 0);
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      sim.setScroll(chapter, k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapter, measureQuiet]);

  // Play: move on after each chapter has had time to play out.
  useEffect(() => {
    if (!playing) return;
    if (chapter >= LAST) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(next, AUTO_MS + PLAY_MS[chapter]);
    return () => window.clearTimeout(id);
  }, [playing, chapter, next]);

  // Arrow keys move between chapters, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back]);

  // A sideways swipe on the picture moves between chapters; up and down
  // still scroll the page.
  const onTouchStart = (e: ReactTouchEvent) => {
    const p = e.touches[0];
    swipe.current = { x: p.clientX, y: p.clientY };
  };
  const onTouchEnd = (e: ReactTouchEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - start.x;
    const dy = p.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      setPlaying(false);
      if (dx < 0) next();
      else back();
    }
  };

  const hub = (i: number) => simRef.current?.setHubHover(i);
  const c = CHAPTERS[chapter];
  const readout = c.readout.map(([k, v]) =>
    k === "People" && people ? ([k, String(people)] as const) : ([k, v] as const),
  );

  return (
    <div className={`${s.root} ${t.root}`} data-ch={chapter}>
      <section
        className={`${s.stage} ${t.stage}`}
        ref={stageRef}
        aria-label="The story, in six chapters"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <canvas
          ref={canvasRef}
          className={s.canvas}
          role="img"
          aria-label={`Diagram of people and groups. ${FIGURES[chapter]}`}
        />
        <div className={s.fade} aria-hidden="true" />

        {/* Phones: tap the right of the picture for next, the left for back. */}
        <div className={t.tap} aria-hidden="true">
          <button type="button" tabIndex={-1} onClick={() => go(chapter - 1)} />
          <button type="button" tabIndex={-1} onClick={() => go(chapter + 1)} />
        </div>

        <header className={`${s.mast} ${t.mast}`}>
          <Link href="/" className={s.mark}>
            <Mark />
            <span>Open Social</span>
          </Link>
          <nav className={t.tabs} aria-label="Chapters">
            {TAB_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => go(i)}
                aria-current={chapter === i ? "step" : undefined}
              >
                <span className={t.tabNum}>{pad(i)}</span>
                <span className={t.tabLabel}>{label}</span>
              </button>
            ))}
          </nav>
          <span className={t.count} aria-hidden="true">
            {pad(chapter)} / {pad(LAST)}
          </span>
          <Link href="/docs/" className={s.docs}>
            Docs
          </Link>
        </header>

        <nav className={t.progress} aria-label="Chapter progress">
          {TAB_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => go(i)}
              data-on={i <= chapter}
              aria-current={chapter === i ? "step" : undefined}
              aria-label={`${pad(i)} ${label}`}
            />
          ))}
        </nav>

        <aside className={s.readout} aria-label="Figure notes">
          <p className={s.fig}>
            Fig. {pad(chapter)} <span>{c.kicker}</span>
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

        {chapter === 0 ? (
          <div className={t.head} ref={headRef}>
            <h1 className={s.headline}>
              Groups,
              <span>set free.</span>
            </h1>
            <p className={`${s.lede} ${t.lede}`}>
              Open Social is a proposed open standard for groups on the open social web.
            </p>
            <button
              type="button"
              className={`${t.btn} ${t.primary} ${t.start}`}
              onClick={() => go(1)}
            >
              See what happens <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <div className={t.panel} key={chapter} aria-live="polite">
            <div className={t.panelTop}>
              <p className={s.num} aria-hidden="true">
                {pad(chapter)}
                <small>/{pad(LAST)}</small>
              </p>
              <p className={s.kicker}>{c.kicker}</p>
              <div className={t.arrows}>
                <button type="button" onClick={() => go(chapter - 1)} aria-label="Back">
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => go(chapter === LAST ? 0 : chapter + 1)}
                  aria-label={chapter === LAST ? "Start over" : "Next"}
                >
                  {chapter === LAST ? "↺" : "→"}
                </button>
              </div>
            </div>
            <h2 className={s.title}>{c.title}</h2>
            <p className={s.body}>{c.body}</p>
            {chapter === LAST ? (
              <p className={s.more}>
                <Link href="/docs/">Read the docs</Link>
                <Link href="/reference/lexicons/">Browse the lexicons</Link>
              </p>
            ) : null}
            <div className={t.controls}>
              <button type="button" className={t.btn} onClick={() => go(chapter - 1)}>
                <span aria-hidden="true">←</span> Back
              </button>
              {chapter === LAST ? (
                <button type="button" className={`${t.btn} ${t.primary}`} onClick={() => go(0)}>
                  Start over <span aria-hidden="true">↺</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={`${t.btn} ${t.primary}`}
                  onClick={() => go(chapter + 1)}
                >
                  Next: {TAB_LABELS[chapter + 1]} <span aria-hidden="true">→</span>
                </button>
              )}
              {chapter < LAST ? (
                <button
                  type="button"
                  className={t.play}
                  aria-pressed={playing}
                  onClick={() => setPlaying((p) => !p)}
                >
                  {playing ? "Pause" : "Play"}
                </button>
              ) : null}
            </div>
          </div>
        )}
      </section>

      <section className={t.after} aria-labelledby="orbit-steps-ways">
        <h2 className={t.afterHead} id="orbit-steps-ways">
          Pick a way in.
        </h2>
        <ul className={t.doors}>
          {AUDIENCES.map((a) => (
            <li key={a.slug}>
              <Link href={`/for/${a.slug}/`}>
                <b>{a.door.title}</b>
                <span>{a.door.text}</span>
                <i>/for/{a.slug} →</i>
              </Link>
            </li>
          ))}
        </ul>
        <p className={t.std}>
          <Link href="/docs/">Read the docs</Link>
          <Link href="/reference/lexicons/">Browse the lexicons</Link>
        </p>
      </section>

      <footer className={s.foot}>
        <p className={s.footMark}>
          <Mark />
          Open Social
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
