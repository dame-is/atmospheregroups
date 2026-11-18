"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { CopyPrompt } from "@/components/prompt/CopyPrompt";
import { COPY, NAME } from "@/components/prompt/words";
import { BAND, DOORS, EM, ONCE, SURF, SURF_LINE, SURF_NOTE, WAYS_TITLE } from "../breakout/copy";
import { Letters } from "../breakout/Letters";
import { easeOut, prefersReducedMotion, span } from "../breakout/useScene";
import { Clouds, type Ground, type Places, type Rect, setNight, TRAVEL } from "./clouds";
import { MOVE, MOVE_LINE } from "./copy";
import s from "./liftoff.module.css";
import { outBack } from "./pressure";

// Liftoff's parts after the opening (Liftoff.tsx), one statement to a screen
// in the page's ordinary flow, scrolled to like any page's sections:
//
//   three: no more starting over, the book club held still with a note on
//     each thing its account holds
//   four: surf the web, together, the book club riding the band of apps
//   five: change hosts, keep everyone, the book club moving to another host
//   six: the two doors, with the docs and the agent quick start under them
//
// Each of the first three plays once, when most of it has scrolled into
// view: its type comes in, and the book club comes down into its place on
// its own canvas (clouds.ts) and acts the statement out. It keeps moving for
// as long as the part was on screen when the landing page played as a set of
// stories, then slows to a stop and stays still. Its clock only runs while
// it's on screen, so it waits for anyone who scrolls away part way through.
// A part that's already on screen or above it when the page loads, as after
// a reload half way down, is shown played and at rest. With reduced motion
// every part is shown that way and nothing moves. Without scripts the CSS
// shows each part played, without the cloud.
//
// The wording is Breakout's (its copy.ts) and Liftoff's (copy.ts), all of it
// a draft for Dame to rewrite.

// What the book club is doing in each part, for screen readers. A draft, like
// the rest.
const FIGURES = {
  lasting:
    "Overdue Book Club up close, a cloud made of three sheets: the back one is its members, the middle one its roles, and the front one, with a dot on it, its account. A dashed line round the cloud is its rules.",
  surf: "Overdue Book Club's cloud rides along a band of app names, linked to the app under it.",
  move: "Overdue Book Club's cloud stands on Host A's plot of ground, and two notices go up on the plot: prices going up, and closing in March. The cloud lifts off, leaves them there, and lands on Host B's plot.",
} as const;

// How long a part takes to slow to a stop once its time is up, and how long
// after that the cloud has to finish settling before the drawing stops, in ms.
const SLOW = 1400;
const SETTLE = 1000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Where an element is within its part. Unlike its box on screen, this doesn't
// move while the page scrolls.
function rectIn(el: Element | null, root: HTMLElement): Rect {
  let x = 0;
  let y = 0;
  let n = el instanceof HTMLElement ? el : null;
  const w = n?.offsetWidth ?? 0;
  const h = n?.offsetHeight ?? 0;
  for (; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w, h };
}

const room = (root: HTMLElement, name: string) =>
  rectIn(root.querySelector(`[data-room="${name}"]`), root);

type Put = (el: HTMLElement, name: string, value: number) => void;

// Writes a custom property only when it has changed, so a still picture
// costs nothing to restyle.
export function makeWriter(): Put {
  const seen = new Map<HTMLElement, Map<string, string>>();
  return (el, name, value) => {
    const text = value.toFixed(4);
    let mine = seen.get(el);
    if (!mine) {
      mine = new Map();
      seen.set(el, mine);
    }
    if (mine.get(name) === text) return;
    mine.set(name, text);
    el.style.setProperty(name, text);
  };
}

interface Spec {
  /** Which of the clouds' scenes the part is (clouds.ts). */
  scene: 2 | 3 | 4;
  /** What is behind the cloud. */
  ground: Ground;
  /** How long its own type takes to play, in ms (in part five, the group's
   *  trip to its new host as well). */
  play: number;
  /** How long it moves for before it slows to a stop, in ms. */
  ms: number;
  /** Where the cloud goes, measured from the part. */
  place: (root: HTMLElement) => Places;
  /** The part's own custom properties, for how far its type has played (`p`)
   *  and how far through its time it is (`fill`), each 0 to 1. They go on
   *  its slide, which is where its class gives them their values without
   *  scripts: written on the part, the slide's own would win. */
  write: (slide: HTMLElement, put: Put, p: number, fill: number) => void;
}

// No more starting over: a wave of weight through the type, then the notes.
const LASTING: Spec = {
  scene: 2,
  ground: "paper",
  play: 2400,
  ms: 8500,
  place: (root) => ({ hold: room(root, "hold") }),
  write: (slide, put, p) => {
    put(slide, "--w", span(p, 0.08, 0.78));
    put(slide, "--note", easeOut(span(p, 0.7, 0.9)));
  },
};

// Surf the web, together: the two halves of the line from either side. The
// band coasts in, then drifts under the group riding it, and slows to a stop
// with it.
const SURFING: Spec = {
  scene: 3,
  ground: "sky",
  play: 2600,
  ms: 9500,
  place: (root) => ({ ride: room(root, "ride") }),
  write: (slide, put, p, fill) => {
    put(slide, "--a", easeOut(span(p, 0, 0.55)));
    put(slide, "--a2", easeOut(span(p, 0.2, 0.8)));
    put(slide, "--b", easeOut(p) + smooth(fill) * 0.5);
  },
};

// Moving day: the notices slapped on the first host's plot one after the
// other while the group stands there, the first line as it leaves them, and
// the second as it lands. WHY_AT is when each notice goes on, as a share of
// the play, and SLAP how long that takes, about as long as FriendCorp's do
// (pressure.ts).
const WHY_AT = [0.1, 0.18];
const SLAP = 0.028;
const MOVING: Spec = {
  scene: 4,
  ground: "field",
  play: 6000,
  ms: 11000,
  place: (root) => ({
    move: { room: room(root, "yard"), from: room(root, "from"), to: room(root, "to") },
  }),
  write: (slide, put, p) => {
    const lands = TRAVEL.start + TRAVEL.length;
    WHY_AT.forEach((at, k) => {
      const on = span(p, at, at + SLAP);
      put(slide, `--why${k}`, Math.min(1, on * 3));
      put(slide, `--slap${k}`, 1.45 - 0.45 * outBack(on, 2.2));
    });
    put(slide, "--t1", easeOut(span(p, TRAVEL.start - 0.08, TRAVEL.start + 0.14)));
    put(slide, "--land", easeOut(span(p, lands - 0.017, lands + 0.07)));
    put(slide, "--t2", easeOut(span(p, lands, lands + 0.19)));
  },
};

// A part's clocks and its cloud, set up once.
function usePart(spec: Spec) {
  const rootRef = useRef<HTMLElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const slide = slideRef.current;
    const canvas = canvasRef.current;
    if (!root || !slide || !canvas) return;
    const { scene, ground, play, ms, place, write } = spec;
    const reduced = prefersReducedMotion();
    const family = getComputedStyle(root).getPropertyValue("--font-flex").trim();
    const clouds = new Clouds(canvas, {
      font: `${family ? `${family}, ` : ""}Arial, sans-serif`,
      reduced,
      notes: ONCE.made,
      single: true,
    });
    const put = makeWriter();
    const groundAt = () => ground;
    const done = ms + SLOW + SETTLE;

    // How long it has been playing, in ms, or null until it starts. Played
    // already, it's at the end.
    const ahead = root.getBoundingClientRect().top < window.innerHeight * 0.5;
    let elapsed: number | null = reduced || ahead ? done : null;
    let inView = false;
    let pageVisible = document.visibilityState === "visible";
    let gone = false;

    const measure = () => {
      const w = root.offsetWidth;
      const h = root.offsetHeight;
      if (w < 1 || h < 1) return false;
      clouds.resize(w, h);
      clouds.place(place(root));
      return true;
    };

    // The type at the start until it plays. The cloud isn't drawn until then.
    const paint = (dt: number) => {
      const t = elapsed ?? 0;
      const p = clamp01(t / play);
      const fill = clamp01(t / ms);
      write(slide, put, p, fill);
      if (elapsed === null) return;
      clouds.step(dt / 1000, {
        scene,
        released: true,
        play: p,
        story: fill,
        held: false,
        pace: 1 - span(t, ms, ms + SLOW),
        groundAt,
      });
    };

    const running = () =>
      !reduced && !gone && inView && pageVisible && elapsed !== null && elapsed < done;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (elapsed !== null) elapsed = Math.min(done, elapsed + dt);
      paint(dt);
      if (running()) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    // Drawn moving while it plays; otherwise drawn once, straight where it
    // should be, whenever something changes. Until it plays, the cloud is
    // left to come down into its place when it does.
    const redraw = () => {
      if (gone) return;
      if (running()) {
        if (!raf) raf = requestAnimationFrame(frame);
        return;
      }
      if (elapsed !== null) clouds.settle();
      paint(0);
    };

    // It plays once most of it is on screen, or most of the screen if it's
    // taller than that.
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        const share = Math.min(0.6, (0.6 * window.innerHeight) / Math.max(1, root.offsetHeight));
        if (elapsed === null && entry.intersectionRatio >= share - 0.01) elapsed = 0;
        if (running() && !raf) raf = requestAnimationFrame(frame);
      },
      { threshold: steps },
    );
    io.observe(root);

    const ro = new ResizeObserver(() => {
      if (measure()) redraw();
    });
    ro.observe(root);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (running() && !raf) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Come late, the typeface moves what the cloud is placed by.
    document.fonts?.ready.then(() => {
      if (!gone && measure()) redraw();
    });

    // Day or night. The page's colors follow the theme by themselves; the
    // cloud is drawn, so it's told. --night is set on the root element
    // (globals.css) by the switch.
    const hour = () => {
      const night = getComputedStyle(document.documentElement).getPropertyValue("--night");
      setNight(night.trim() === "1");
      redraw();
    };
    const themed = new MutationObserver(hour);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    measure();
    if (elapsed === null) write(slide, put, 0, 0);
    hour();

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themed.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [spec]);

  return { rootRef, slideRef, canvasRef };
}

// One part: a screen of its own, with the cloud's canvas over it. The part
// is the container its type and the short-screen rules go by (cqh, @container
// in liftoff.module.css), so it has no padding of its own: the slide inside it
// has the padding, as the opening's does, and the container stays a whole
// screen.
function Part({
  id,
  spec,
  className,
  figure,
  children,
}: {
  id: string;
  spec: Spec;
  className: string;
  figure: string;
  children: ReactNode;
}) {
  const { rootRef, slideRef, canvasRef } = usePart(spec);
  return (
    <section ref={rootRef} id={id} className={s.part} aria-labelledby={`${id}-h`}>
      <div ref={slideRef} className={`${s.slide} ${className}`}>
        {children}
      </div>
      <canvas
        ref={canvasRef}
        className={s.clouds}
        role="img"
        aria-label={`The group in the picture. ${figure}`}
      />
    </section>
  );
}

// Part three: no more starting over.
export function Lasting() {
  return (
    <Part id="lo-last" spec={LASTING} className={s.lasting} figure={FIGURES.lasting}>
      <h2 id="lo-last-h" className={s.lastingType} aria-label={ONCE.line}>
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
      <div className={s.under}>
        <p className={s.note}>{ONCE.note}</p>
        <div className={s.hold} data-room="hold" aria-hidden="true" />
      </div>
    </Part>
  );
}

// Part four: surf the web, together.
export function Surf() {
  return (
    <Part id="lo-surf" spec={SURFING} className={s.surf} figure={FIGURES.surf}>
      <h2 id="lo-surf-h" className={s.surfType} aria-label={SURF_LINE}>
        <span className={`${s.surfLine} ${s.surfFirst}`} aria-hidden="true">
          <span className={s.surfWord}>{SURF.lead}</span>{" "}
          <span className={s.surfWord}>{SURF.rest}</span>
        </span>
        <span className={s.ride} data-room="ride" aria-hidden="true" />
        <span className={s.band} aria-hidden="true">
          <span className={s.drift}>
            {["a", "b", "c", "d"].flatMap((copy) =>
              BAND.map((item) => (
                <span key={copy + item} className={s.item}>
                  {item}
                  <i className={s.sep} />
                </span>
              )),
            )}
          </span>
        </span>
        <span className={`${s.surfLine} ${s.surfLast}`} aria-hidden="true">
          {SURF.last}
        </span>
      </h2>
      <p className={s.note}>{SURF_NOTE}</p>
    </Part>
  );
}

// Part five: moving day. The group moves to another host.
export function Move() {
  return (
    <Part id="lo-move" spec={MOVING} className={s.move} figure={FIGURES.move}>
      <div className={s.yard} data-room="yard" aria-hidden="true">
        {MOVE.hosts.map((host, k) => (
          <div key={host.at} className={s.host}>
            <span className={s.plot} data-room={k ? "to" : "from"}>
              {k ? null : (
                <span className={s.why}>
                  {MOVE.why.map((text, n) => (
                    <span
                      key={text}
                      className={s.whyNote}
                      style={
                        { "--on": `var(--why${n})`, "--slap": `var(--slap${n})` } as CSSProperties
                      }
                    >
                      {text}
                    </span>
                  ))}
                </span>
              )}
            </span>
            <span className={s.hostName}>{host.name}</span>
            <span className={s.hostAt}>{host.at}</span>
          </div>
        ))}
      </div>
      <h2 id="lo-move-h" className={s.moveType} aria-label={MOVE_LINE}>
        {MOVE.lines.map((line) => (
          <span key={line} className={s.moveLine} aria-hidden="true">
            {line}
            <span className={s.moveStop}>.</span>
          </span>
        ))}
      </h2>
      <p className={s.note}>{MOVE.note}</p>
    </Part>
  );
}

// Part six: the two doors, the sky over the field, and under them the other
// two ways on: the docs, and the agent quick start, which copies `prompt`
// (src/content/prompts.ts) for someone to paste into their AI app.
export function Ways({ prompt }: { prompt: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const doorsRef = useRef<HTMLUListElement>(null);

  // On a touch screen each door's line is always showing, over its name.
  // Where a door hasn't the room for both, the doors are down to their names.
  // It's measured, not guessed from the screen's size, since it turns on how
  // the lines wrap.
  useEffect(() => {
    const root = rootRef.current;
    const doors = doorsRef.current;
    if (!root || !doors) return;
    const always = window.matchMedia("(hover: none)");
    let gone = false;
    const fit = () => {
      if (gone) return;
      delete doors.dataset.names;
      if (!always.matches) return;
      const crowded = Array.from(doors.children).some((door) => {
        const line = door.querySelector('[data-door="line"]')?.getBoundingClientRect();
        const name = door.querySelector('[data-door="name"]')?.getBoundingClientRect();
        return line && name && line.height > 0 && line.bottom > name.top - 8;
      });
      if (crowded) doors.dataset.names = "";
    };
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    always.addEventListener("change", fit);
    document.fonts?.ready.then(fit);
    return () => {
      gone = true;
      ro.disconnect();
      always.removeEventListener("change", fit);
    };
  }, []);

  return (
    <section ref={rootRef} id="lo-ways" className={s.part} aria-labelledby="lo-ways-h">
      <div className={`${s.slide} ${s.ways}`}>
        <h2 id="lo-ways-h" className={s.waysTitle}>
          {WAYS_TITLE}
        </h2>
        <ul ref={doorsRef} className={s.doors}>
          {DOORS.map((d) => (
            <li key={d.href} className={s[d.tone]}>
              <Link
                href={d.href}
                className={s.door}
                style={{ "--em": EM, "--wdth": d.wdth, "--wght": d.wght } as CSSProperties}
                aria-label={`${d.word}. ${d.line}`}
              >
                <span className={s.reveal} data-door="line">
                  <span className={s.doorLine}>{d.line}</span>
                  <span className={s.go} aria-hidden="true">
                    Read more <span className={s.arrow}>→</span>
                  </span>
                </span>
                <span className={s.word} data-door="name">
                  {d.word}
                </span>
                {/* On a phone the arrow stands in the door's corner. */}
                <span className={`${s.arrow} ${s.corner}`} aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={s.std}>
          <Link href="/docs/" className={s.docs}>
            Read the docs
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path
                d="M3 8h10M8.8 3.8 13 8l-4.2 4.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </Link>
          <CopyPrompt
            text={prompt}
            className={s.quick}
            label={COPY}
            copied={
              <>
                <Icon name="check" size={18} />
                Copied. Paste it into your AI app
              </>
            }
          >
            <Icon name="copy" size={18} />
            {NAME}
          </CopyPrompt>
        </p>
      </div>
    </section>
  );
}
