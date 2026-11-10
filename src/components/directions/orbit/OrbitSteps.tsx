"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AUDIENCES } from "@/content/audiences";
import { CHAPTERS, HUBS } from "./data";
import { FIGURES, Mark, num } from "./Orbit";
import s from "./orbit.module.css";
import { OrbitSim } from "./sim";
import t from "./steps.module.css";

// Orbit as a story: the same living diagram, playing through its chapters on
// its own like a set of stories, with a segmented bar that fills as each one
// plays. Tap or click the right side to skip ahead and the left to go back
// while it keeps playing, or hold to pause. Back, Pause and Next sit under the
// chapter's text, low on a phone where a thumb reaches them. It stops on the
// last chapter. Back and Next (or the arrow keys),
// choosing a chapter from the bar, and opening a link to one (#breakout)
// all stop the story where they land, until Play. With reduced motion it
// doesn't play by itself; the same controls step through.
//
// On a phone the text sits under the picture, and each chapter's picture
// fits in the room above its own text. Opening Start here there sets the
// text aside, so the three ways in have the screen down to the controls.

const LAST = CHAPTERS.length - 1;
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const SLUGS = CHAPTERS.map((c) => slug(c.kicker));
const LABELS = ["Walled gardens", "Breakout", "Apps", "Moving", "Network"];

// How long each chapter plays before the story moves on, in ms. The last one stays.
const STORY_MS = [8500, 8000, 9500, 9000, 0];
// The parts of a chapter that animate once it opens, in ms: in the apps
// chapter they arrive one by one, in the moving one the group travels.
const PLAY_MS = [0, 0, 7000, 5000, 0];
// A press shorter than this is a tap; longer is a hold, which pauses.
const HOLD_MS = 220;

// The last chapter here has no doors in the picture: the ways in are under
// the story, and behind Start here.
const LAST_FIGURE =
  "Twelve groups and six apps form one network, with a spot to start from and one for your own app.";

// The chapter the address points at, or -1.
function chapterFromHash(): number {
  return SLUGS.indexOf(window.location.hash.replace(/^#/, ""));
}

// Where an element starts within the stage. Unlike its box on screen, this
// doesn't move while the element slides in.
function topIn(el: HTMLElement, stage: HTMLElement): number {
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
    y += n.offsetTop;
  }
  return y;
}

export function OrbitSteps() {
  const router = useRouter();
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const waysRef = useRef<HTMLElement>(null);
  const simRef = useRef<OrbitSim | null>(null);

  const [chapter, setChapter] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Start here is open, asking what brings you here.
  const [asking, setAsking] = useState(false);

  // What the animation loop reads every frame.
  const chapterRef = useRef(0);
  const storyRef = useRef(0); // ms the current chapter has played
  const animRef = useRef(0); // ms its own animation has run
  const heldRef = useRef(false);
  const playingRef = useRef(false);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const press = useRef<{ at: number; x: number; y: number; dir: number } | null>(null);

  const playing = !reduced && !paused && chapter < LAST;
  playingRef.current = playing;

  // Open a chapter and start its clock from the beginning.
  const open = useCallback((i: number) => {
    const ch = Math.max(0, Math.min(LAST, i));
    chapterRef.current = ch;
    storyRef.current = 0;
    animRef.current = 0;
    setChapter(ch);
  }, []);

  const step = useCallback(
    (dir: number) => {
      open(chapterRef.current + dir);
    },
    [open],
  );

  // Taking the controls (Back, Next, the bar, a link) stops the story where it
  // lands, until Play. Taps on the picture keep it playing, as in stories.
  const jump = useCallback(
    (i: number) => {
      setPaused(true);
      open(i);
    },
    [open],
  );

  // Tell the diagram where the words are: the first screen's headline, to
  // keep dots out from under it, and on phones where the chapter's text and
  // the controls start, so each chapter's picture fits in the room above.
  const measure = useCallback(() => {
    const sim = simRef.current;
    const stage = stageRef.current;
    const head = headRef.current;
    if (!sim || !stage) return;
    if (head) {
      const st = stage.getBoundingClientRect();
      const r = head.getBoundingClientRect();
      sim.setQuiet({ x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height });
    } else {
      sim.setQuiet(null);
    }
    const text = head ?? panelRef.current;
    if (text) sim.setFloor(CHAPTERS[chapterRef.current].scene, topIn(text, stage));
    if (deckRef.current) sim.setGround(topIn(deckRef.current, stage));
  }, []);

  // The diagram and the story clock, set up once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up once; open, jump and measure are stable
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const root = stage.parentElement ?? stage;
    const cs = getComputedStyle(root);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = isReduced;
    setReduced(isReduced);
    const sansVar = cs.getPropertyValue("--orbit-sans").trim();
    const sim = new OrbitSim(canvas, {
      sans: `${sansVar ? `${sansVar}, ` : ""}system-ui, sans-serif`,
      reduced: isReduced,
      // The story bar runs along the top.
      insetTop: 28,
      // The ways in are under the story, not in the picture.
      doors: false,
      onInfo: () => {},
      onOpen: setAsking,
    });
    simRef.current = sim;

    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    const updateVisible = () => {
      visibleRef.current = inView && pageVisible;
    };

    const ro = new ResizeObserver(() => {
      const r = stage.getBoundingClientRect();
      sim.resize(r.width, r.height);
      measure();
    });
    ro.observe(stage);
    // The story only plays while most of it is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        sim.setInView(entry.isIntersecting);
        inView = entry.intersectionRatio >= 0.5;
        updateVisible();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(stage);

    // Hover labels still work through the tap layer: listen on the stage.
    const onMove = (e: PointerEvent) => {
      // No names popping up under the story's own controls.
      if ((e.target as Element | null)?.closest?.("[data-controls]")) {
        sim.pointerLeave();
        return;
      }
      const r = stage.getBoundingClientRect();
      sim.pointerMove(e.clientX - r.left, e.clientY - r.top, e.pointerType === "touch");
    };
    const onLeave = () => sim.pointerLeave();
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      sim.setPageVisible(pageVisible);
      updateVisible();
    };
    const onHash = () => {
      const i = chapterFromHash();
      if (i >= 0) jump(i);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("hashchange", onHash);
    // A link to a chapter opens on it and waits; otherwise the story plays from the top.
    const linked = chapterFromHash();
    if (linked > 0) jump(linked);
    else open(0);

    // One loop drives the diagram's timed parts, the bar and the story.
    let raf = 0;
    let last = performance.now();
    let drawnCh = -1;
    let drawnLocal = -1;
    const loop = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const ch = chapterRef.current;
      if (!heldRef.current) animRef.current += dt;
      // reducedRef, not only playingRef: the first frames can come before the
      // render that knows about reduced motion, and would skip the opening.
      const advancing =
        playingRef.current && !reducedRef.current && !heldRef.current && visibleRef.current;
      if (advancing) storyRef.current += dt;

      const pm = PLAY_MS[ch];
      const local = reducedRef.current || !pm ? 1 : Math.min(1, animRef.current / pm);
      if (ch !== drawnCh || local !== drawnLocal) {
        sim.setScroll(CHAPTERS[ch].scene, local);
        drawnCh = ch;
        drawnLocal = local;
      }

      const sm = STORY_MS[ch];
      const fill = reducedRef.current || !sm ? 1 : Math.min(1, storyRef.current / sm);
      stage.style.setProperty("--fill", fill.toFixed(4));
      if (advancing && sm && fill >= 1 && ch < LAST) open(ch + 1);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("hashchange", onHash);
      sim.destroy();
      simRef.current = null;
    };
  }, []);

  // Each chapter's text is its own height, and can change again as it wraps
  // or its font arrives, so measure whenever it does.
  // biome-ignore lint/correctness/useExhaustiveDependencies: rerun when the chapter, and so its text, changes
  useEffect(() => {
    measure();
    const text = headRef.current ?? panelRef.current;
    if (!text) return;
    const ro = new ResizeObserver(measure);
    ro.observe(text);
    return () => ro.disconnect();
  }, [chapter, measure]);

  // The address names the chapter only while the story is stopped on it, so a
  // link copied mid-story starts from the top and plays.
  useEffect(() => {
    const hash = (paused || reduced) && chapter > 0 ? `#${SLUGS[chapter]}` : "";
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${hash}`);
    }
  }, [chapter, paused, reduced]);

  // Arrow keys step through, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape") {
        simRef.current?.unzoom();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        jump(chapterRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jump(chapterRef.current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump]);

  // The picture: a tap moves (right side ahead, left side back), a hold
  // pauses, and a sideways swipe moves. Vertical drags scroll the page.
  const release = () => {
    heldRef.current = false;
    setHeld(false);
  };
  const onDown = (dir: number) => (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    // Keep getting this pointer's events even if a swipe crosses to the other side.
    e.currentTarget.setPointerCapture(e.pointerId);
    press.current = { at: performance.now(), x: e.clientX, y: e.clientY, dir };
    heldRef.current = true;
    setHeld(true);
  };
  const onUp = (e: ReactPointerEvent) => {
    const p = press.current;
    press.current = null;
    release();
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
    } else if (performance.now() - p.at < HOLD_MS && Math.hypot(dx, dy) < 12) {
      // In the last chapter the picture is a way in: a group, Your app, and
      // Your group, which opens onto the three ways in.
      const r = stageRef.current?.getBoundingClientRect();
      const hit = r ? simRef.current?.tap(e.clientX - r.left, e.clientY - r.top) : null;
      if (typeof hit === "string") router.push(hit);
      else if (!hit) step(p.dir);
    }
  };
  const onCancel = () => {
    press.current = null;
    release();
  };

  const replay = () => {
    setPaused(false);
    open(0);
  };
  const toWays = () =>
    waysRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

  // Pause and play, or replay at the end, with a ring that fills as the
  // chapter plays.
  const toggle = () =>
    chapter === LAST ? (
      <button type="button" className={t.play} onClick={replay} aria-label="Play the story again">
        <Icon kind="replay" size={18} />
      </button>
    ) : reduced ? null : (
      <button
        type="button"
        className={t.play}
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play" : "Pause"}
      >
        <Ring />
        <Icon kind={paused ? "play" : "pause"} size={16} />
      </button>
    );

  const c = CHAPTERS[chapter];

  return (
    <div className={`${s.root} ${t.root}`} data-ch={chapter} data-asking={asking || undefined}>
      <section ref={stageRef} className={`${s.stage} ${t.stage}`} aria-label="The story">
        <canvas
          ref={canvasRef}
          className={s.canvas}
          role="img"
          aria-label={`Diagram of people and groups. ${chapter === LAST ? LAST_FIGURE : FIGURES[chapter]}`}
        />
        <div className={`${s.fade} ${t.fade}`} aria-hidden="true" />

        <div className={t.tap} aria-hidden="true">
          {[-1, 1].map((dir) => (
            <div
              key={dir}
              className={dir < 0 ? t.tapBack : t.tapNext}
              onPointerDown={onDown(dir)}
              onPointerUp={onUp}
              onPointerCancel={onCancel}
            />
          ))}
        </div>

        <header className={`${s.mast} ${t.mast}`}>
          <Link href="/" className={s.mark}>
            <Mark />
            <span>Open Social</span>
          </Link>
          <span className={s.tag}>A proposed standard for groups on atproto</span>
          <div className={t.mastEnd}>
            <Link href="/docs/" className={s.docs}>
              Docs
            </Link>
          </div>
        </header>

        <div className={t.story} ref={barRef} data-held={held || undefined} data-controls>
          <ol className={t.segs} aria-label="Chapters">
            {LABELS.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  data-state={i < chapter ? "done" : i === chapter ? "now" : "next"}
                  aria-current={chapter === i ? "step" : undefined}
                  aria-label={`${num(i)} ${label}`}
                >
                  <span className={t.track} aria-hidden="true">
                    <span className={t.fill} />
                  </span>
                  <span className={t.segLabel} aria-hidden="true">
                    <span>{num(i)}</span> {label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className={t.col}>
          {chapter === 0 ? (
            <div className={t.head} ref={headRef}>
              <h1 className={s.display}>{c.title}</h1>
              <p className={s.body}>{c.body}</p>
            </div>
          ) : (
            <div
              className={chapter === LAST ? `${t.panel} ${t.last}` : t.panel}
              key={chapter}
              ref={panelRef}
              aria-live={playing ? "off" : "polite"}
            >
              <p className={`${s.num} ${t.num}`} aria-hidden="true">
                {num(chapter)}
              </p>
              <h2 className={c.big ? s.display : s.title}>{c.title}</h2>
              <p className={s.body}>{c.body}</p>
              {chapter === LAST ? (
                <p className={t.hint}>
                  Not sure where to begin? Choose Start here, or a group like yours.
                </p>
              ) : null}
              {chapter === LAST ? (
                <p className={`${s.more} ${t.links}`}>
                  <Link href="/docs/">Read the docs</Link>
                  <Link href="/reference/lexicons/">Browse the lexicons</Link>
                </p>
              ) : null}
            </div>
          )}

          {/* The controls sit under the text, in the same place every chapter. */}
          <div className={t.deck} ref={deckRef} data-controls>
            <button
              type="button"
              className={t.back}
              onClick={() => jump(chapterRef.current - 1)}
              disabled={chapter === 0}
              aria-label="Back"
            >
              <Chevron to="left" />
            </button>
            {toggle()}
            {chapter === LAST ? (
              <button type="button" className={t.next} onClick={toWays}>
                Ways to get started <Chevron to="down" />
              </button>
            ) : (
              <button type="button" className={t.next} onClick={() => jump(chapterRef.current + 1)}>
                Next <small>{LABELS[chapter + 1]}</small>
                <Chevron to="right" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section ref={waysRef} className={t.after} aria-labelledby="orbit-steps-ways">
        <h2 className={t.afterHead} id="orbit-steps-ways">
          Ways to get started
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

const CHEVRONS = { left: "M10 3 5 8l5 5", right: "m6 3 5 5-5 5", down: "m3 6 5 5 5-5" };

function Chevron({ to }: { to: keyof typeof CHEVRONS }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d={CHEVRONS[to]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// The chapter's progress, drawn around the big play button.
function Ring() {
  return (
    <svg className={t.ring} viewBox="0 0 72 72" aria-hidden="true">
      <circle className={t.ringTrack} cx="36" cy="36" r="35" pathLength={1} />
      <circle className={t.ringFill} cx="36" cy="36" r="35" pathLength={1} />
    </svg>
  );
}

function Icon({ kind, size }: { kind: "play" | "pause" | "replay"; size: number }) {
  if (kind === "pause") {
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
        <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" fill="currentColor" />
        <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "play") {
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
        <path d="M4.5 2.8v10.4L13 8Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      <path
        d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
