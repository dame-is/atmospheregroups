"use client";

import Link from "next/link";
import {
  type CSSProperties,
  Fragment,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/Icon";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { BOOK_CLUB } from "@/content/groups";
import { prefersReducedMotion } from "@/lib/motion";
import { SPEC_LEXICONS_HREF } from "@/lib/nav";
import type { DraftNames } from "@/lib/proposal";
import { Clouds, type Ground, type Places, type Rect, setNight, TRAVEL } from "./clouds";
import { HOLDS, type HoldExample, LASTING_WORDS, MADE, MOVE, MOVE_LINE, WAYS } from "./copy";
import { easeOut, span } from "./ease";
import { Letters } from "./Letters";
import s from "./liftoff.module.css";
import { Onward } from "./Onward";
import { outBack } from "./pressure";
import { STEPS, startShare } from "./start";

// Landing page parts: Lasting, Ways (Get started) and Move, which isn't rendered on the page.
// Lasting and Move each draw the book club on a canvas of their own (clouds.ts) and play once
// as they're scrolled to (start.ts). Below in Liftoff.tsx sets the order.

// What the book club is doing in each part, for screen readers.
const FIGURES = {
  lasting:
    "Overdue Book Club up close, a cloud made of three sheets: the back one is its members, the middle one its roles, and the front one, with a dot on it, its account. A dashed line round the cloud is its rules. Further off, smaller and paler, other groups float round it.",
  move: "Overdue Book Club's cloud stands on Host A's plot of ground, and two notices go up on the plot: prices going up, and closing in March. The cloud lifts off, leaves them there, and lands on Host B's plot. Further off, smaller and paler, other groups stand on other hosts' plots.",
} as const;

// How long a part takes to slow to a stop once its time is up, and how long
// after that the cloud has to finish settling before the drawing stops, in ms.
const SLOW = 1400;
const SETTLE = 1000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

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
  scene: 2 | 4;
  /** What is behind the cloud. */
  ground: Ground;
  /** How long its own type takes to play, in ms (for Move, the group's trip to its new host
   *  as well). */
  play: number;
  /** How long it moves for before it slows to a stop, in ms. */
  ms: number;
  /** Where the cloud goes, measured from the part. */
  place: (root: HTMLElement) => Places;
  /** Whether it keeps moving while it's on screen, at full speed, instead of
   *  slowing to a stop once its time is up. */
  idle?: boolean;
  /** Writes the part's custom properties for how far its type has played (`p`) and how far
   *  through its time it is (`fill`), each 0 to 1. They go on the slide, because its class sets
   *  their no-script values there, and those would win over values written on the part. */
  write: (slide: HTMLElement, put: Put, p: number, fill: number) => void;
}

// Lasting: a wave of weight through the type (--w), then the notes (--note).
const LASTING: Spec = {
  scene: 2,
  ground: "field",
  play: 2400,
  ms: 8500,
  idle: true,
  // On a phone or an upright tablet the open card covers the bottom of the cloud's room, so the
  // cloud shrinks to fit above it. The other groups float from the top of the cloud's room down,
  // clear of the note and the Onward link.
  place: (root) => {
    const hold = room(root, "hold");
    const under = room(root, "around");
    const card = root.querySelector("[data-card]");
    if (card) {
      const at = rectIn(card, root);
      const over = at.x < hold.x + hold.w / 2 && at.y > hold.y && at.y < hold.y + hold.h;
      if (over) hold.h = Math.max(96, at.y - hold.y - 8);
    }
    const top = hold.y;
    const around = {
      room: { x: under.x, y: top, w: under.w, h: under.y + under.h - top },
      clear: [
        rectIn(root.querySelector(`.${s.note}`), root),
        rectIn(root.querySelector(`.${s.corner}`), root),
      ],
    };
    return { hold, around };
  },
  write: (slide, put, p) => {
    put(slide, "--w", span(p, 0.08, 0.78));
    put(slide, "--note", easeOut(span(p, 0.7, 0.9)));
  },
};

// Move: the notices go up on the first host's plot one after the other while the group stands
// there, the first line comes in as it leaves and the second as it lands. WHY_AT is when each
// notice goes on, as a share of the play, and SLAP how long that takes, about as long as
// FriendCorp's notices (pressure.ts).
const WHY_AT = [0.1, 0.18];
const SLAP = 0.028;

// Hosts further off, each with a group on it. `d` is how near each is, as a share of the size of
// Host A's and Host B's, so a further one is smaller, paler and higher up. `x` is where its plot
// starts across the yard and `y` where its ground is down it, in percent. The plots are drawn
// here, without names, and the groups on them by clouds.ts, which takes them in the same order.
const FAR = [
  { x: 39, y: 61, d: 0.42 },
  { x: 4, y: 56, d: 0.36 },
  { x: 22, y: 39, d: 0.26 },
  { x: 62, y: 35, d: 0.24 },
  { x: 85, y: 43, d: 0.27 },
  { x: 49, y: 20, d: 0.15 },
] as const;

const MOVING: Spec = {
  scene: 4,
  ground: "paper",
  play: 6000,
  ms: 11000,
  place: (root) => ({
    move: {
      room: room(root, "yard"),
      from: room(root, "from"),
      to: room(root, "to"),
      far: Array.from(root.querySelectorAll<HTMLElement>("[data-far]"), (el) => ({
        ...rectIn(el, root),
        d: Number(el.dataset.far),
      })),
    },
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

/** What a part adds to its cloud: `start` wires it up once the cloud is set
 *  up, with a way to ask for a fresh picture (after placing the cloud again,
 *  if `placeAgain`), and returns what undoes it; `drawn` is told each time a
 *  picture is drawn. */
interface Hooks {
  start?: (clouds: Clouds, root: HTMLElement, again: (placeAgain?: boolean) => void) => () => void;
  drawn?: (clouds: Clouds) => void;
}

// Sets up a part's clock and cloud, and again when the reduced motion setting changes. The clock
// runs only while the part is on screen, so it waits for a reader who scrolls away.
function usePart(spec: Spec, hooks?: Hooks) {
  const rootRef = useRef<HTMLElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Null until the reduced motion setting is known.
  const still = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const slide = slideRef.current;
    const canvas = canvasRef.current;
    if (still === null || !root || !slide || !canvas) return;
    const { scene, ground, play, ms, place, write, idle } = spec;
    const reduced = still;
    const family = getComputedStyle(root).getPropertyValue("--font-flex").trim();
    const clouds = new Clouds(canvas, {
      font: `${family ? `${family}, ` : ""}Arial, sans-serif`,
      reduced,
      notes: MADE,
      single: true,
    });
    const put = makeWriter();
    const groundAt = () => ground;
    const done = ms + SLOW + SETTLE;

    // ms it has been playing, or null until it starts. With reduced motion, or with its top
    // above the middle of the screen at load (a reload half way down), it starts at the end.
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
        pace: idle ? 1 : 1 - span(t, ms, ms + SLOW),
        groundAt,
      });
      hooks?.drawn?.(clouds);
    };

    const running = () =>
      !reduced && !gone && inView && pageVisible && elapsed !== null && (idle || elapsed < done);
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
    // While it plays, run the loop. Otherwise draw one frame, with the cloud settled in place
    // once it has started; before that the cloud stays unsettled so it can come down into place.
    const redraw = () => {
      if (gone) return;
      if (running()) {
        if (!raf) raf = requestAnimationFrame(frame);
        return;
      }
      if (elapsed !== null) clouds.settle();
      paint(0);
    };

    // Starts once it covers a third of the screen (startShare). IntersectionObserver may batch
    // entries, oldest first; the last is current.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting;
        if (elapsed === null && entry.intersectionRatio >= startShare(root)) elapsed = 0;
        if (running() && !raf) raf = requestAnimationFrame(frame);
      },
      // A part that only touches the viewport's edge, as after an Onward link, isn't in view.
      { threshold: STEPS, rootMargin: "-1px 0px" },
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

    // Re-measure once the webfont loads: it moves the elements the cloud is placed by.
    document.fonts?.ready.then(() => {
      if (!gone && measure()) redraw();
    });

    // Theme: canvas colors don't follow CSS, so on each data-theme change read --night (set on
    // <html> in globals.css) and pass it to setNight().
    const hour = () => {
      const night = getComputedStyle(document.documentElement).getPropertyValue("--night");
      setNight(night.trim() === "1", root);
      redraw();
    };
    const themed = new MutationObserver(hour);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    measure();
    if (elapsed === null) write(slide, put, 0, 0);
    hour();
    const unhook = hooks?.start?.(clouds, root, (placeAgain) => {
      if (placeAgain) clouds.place(place(root));
      redraw();
    });

    return () => {
      gone = true;
      unhook?.();
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themed.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [spec, hooks, still]);

  return { rootRef, slideRef, canvasRef };
}

// One part, a screen tall, with the cloud's canvas over it. The section is the size container
// its type and short-screen rules use (cqh, @container in liftoff.module.css), so the padding is
// on the slide inside it and the container stays a whole screen. The Onward link to `next` sits
// in the slide so it takes the slide's colors.
function Part({
  id,
  next,
  spec,
  className,
  figure,
  hooks,
  children,
}: {
  id: string;
  next: string;
  spec: Spec;
  className: string;
  figure: string;
  hooks?: Hooks;
  children: ReactNode;
}) {
  const { rootRef, slideRef, canvasRef } = usePart(spec, hooks);
  return (
    <section ref={rootRef} id={id} className={s.part} aria-labelledby={`${id}-h`}>
      <div ref={slideRef} className={`${s.slide} ${className}`}>
        {children}
        <Onward to={next} className={s.corner} />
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

// Lasting: the four things the group's account holds are buttons beside its cloud. Pointing at
// or focusing a button, or pointing at the part of the cloud it names, picks that part out;
// clicking either opens a card on it. Esc, the card's close button or a click elsewhere closes it.
//
// The buttons are in the cloud's order, back to front, then the line round it. Each value is
// its index in MADE, which is the order of the notes.
const KEYS = [1, 2, 0, 3] as const;

export function Lasting({ next }: { next: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const base = useId();
  const keysRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // What the cloud picks out, first match wins: the part under the pointer, the button with
  // keyboard focus, the open card. `show` passes it to the cloud.
  const now = useRef({
    hover: null as number | null,
    keyed: null as number | null,
    open: null as number | null,
    show: (_placeAgain?: boolean) => {},
  });

  const [hooks] = useState<Hooks>(() => {
    const put = makeWriter();
    return {
      start: (clouds, root, again) => {
        const state = now.current;
        state.show = (placeAgain = false) => {
          clouds.focus(state.hover ?? state.keyed ?? state.open);
          again(placeAgain);
        };
        const leans = !prefersReducedMotion();
        const at = (e: MouseEvent) => {
          const r = root.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width };
        };
        const under = (e: MouseEvent) => {
          const t = e.target instanceof Element ? e.target : null;
          if (t?.closest("[data-card]")) return null;
          const key = t?.closest<HTMLElement>("[data-key]");
          if (key) return Number(key.dataset.key);
          const p = at(e);
          return clouds.hit(p.x, p.y);
        };
        // A mouse picks out what it's over, and the sheets lean toward it. Touch is skipped: a
        // finger isn't over anything until it taps.
        const onMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const k = under(e);
          root.toggleAttribute("data-point", k !== null);
          if (leans) {
            const p = at(e);
            clouds.point(p.x / p.w - 0.5);
          }
          if (k !== state.hover) {
            state.hover = k;
            state.show();
          }
        };
        const onLeave = () => {
          state.hover = null;
          clouds.point(0);
          root.removeAttribute("data-point");
          state.show();
        };
        // A click or tap on the cloud toggles that part's card; anywhere else closes it. The
        // buttons, links and the card handle their own clicks.
        const onClick = (e: MouseEvent) => {
          const t = e.target instanceof Element ? e.target : null;
          if (t?.closest("[data-card], [data-key], a, button")) return;
          const p = at(e);
          const k = clouds.hit(p.x, p.y);
          setOpen((was) => (k === null || k === was ? null : k));
        };
        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);
        root.addEventListener("click", onClick);
        state.show();
        return () => {
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          root.removeEventListener("click", onClick);
          state.show = () => {};
        };
      },
      // The buttons go where the cloud puts its notes, and appear with them.
      drawn: (clouds) => {
        const keys = keysRef.current;
        if (!keys) return;
        const { at, size } = clouds.notes();
        put(keys, "--fs", size);
        for (const el of keys.children) {
          if (!(el instanceof HTMLElement)) continue;
          const n = at[Number(el.dataset.key)];
          if (!n) continue;
          put(el, "--x", n.x);
          put(el, "--y", n.y);
          put(el, "--on", n.on);
          put(el, "--lit", n.lit);
          put(el, "--dim", n.dim);
          el.toggleAttribute("data-on", n.on > 0.5);
        }
      },
    };
  });

  // The cloud keeps the open card's part picked out, and on a phone makes way for the card. The
  // card takes focus as it opens, so its close button is next in tab order.
  useEffect(() => {
    now.current.open = open;
    now.current.show(true);
    if (open !== null) cardRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Closing from the card, or with Esc, returns focus to the part's button.
  const close = useCallback(() => {
    const k = now.current.open;
    setOpen(null);
    if (k !== null) keysRef.current?.querySelector<HTMLElement>(`[data-key="${k}"]`)?.focus();
  }, []);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const name = open === null ? null : MADE[open];
  const hold = name ? HOLDS[name] : null;

  return (
    <Part
      id="lo-last"
      next={next}
      spec={LASTING}
      className={s.lasting}
      figure={FIGURES.lasting}
      hooks={hooks}
    >
      <h2 id="lo-last-h" className={s.lastingType} aria-label={LASTING_WORDS.title}>
        <span className={s.line} aria-hidden="true">
          <span className={s.wd}>
            <Letters text="Sociable," className={s.wl} />
          </span>{" "}
          <span className={s.wd}>
            <Letters text="durable," className={s.wl} from={10} />
          </span>
        </span>
        <span className={s.line} aria-hidden="true">
          <span className={s.wd}>
            <Letters text="and" className={s.wl} from={19} />
          </span>{" "}
          <span className={s.wd}>
            <Letters text="portable" className={s.wl} from={23} />
            <span className={`${s.wl} ${s.stop}`} style={{ "--i": 31 } as CSSProperties}>
              .
            </span>
          </span>
        </span>
      </h2>
      <div className={s.under} data-room="around">
        <p className={s.note}>{LASTING_WORDS.note}</p>
        <div className={s.hold} data-room="hold" aria-hidden="true" />
        {name && hold ? (
          <div
            key={name}
            ref={cardRef}
            id={`${base}-card`}
            className={s.card}
            role="dialog"
            aria-labelledby={`${base}-title`}
            tabIndex={-1}
            data-card=""
          >
            <div className={s.cardHead}>
              <h3 id={`${base}-title`} className={s.cardTitle}>
                <i className={s.keyMark} aria-hidden="true" />
                {name}
              </h3>
              <button type="button" className={s.cardClose} onClick={close} aria-label="Close">
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path
                    d="m3.5 3.5 9 9m0-9-9 9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>
              </button>
            </div>
            <p className={s.cardText}>{hold.text}</p>
            <Example example={hold.example} />
          </div>
        ) : null}
      </div>
      <div ref={keysRef} className={s.keys}>
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            className={s.key}
            data-key={k}
            aria-haspopup="dialog"
            aria-expanded={open === k}
            aria-controls={open === k ? `${base}-card` : undefined}
            onClick={() => setOpen((was) => (was === k ? null : k))}
            onFocus={(e) => {
              if (!e.currentTarget.matches(":focus-visible")) return;
              now.current.keyed = k;
              now.current.show();
            }}
            onBlur={() => {
              now.current.keyed = null;
              now.current.show();
            }}
          >
            <i className={s.keyMark} aria-hidden="true" />
            {MADE[k]}
          </button>
        ))}
      </div>
    </Part>
  );
}

// What one of the four looks like in the book club, which is made up.
function Example({ example }: { example: HoldExample }) {
  let body: ReactNode;
  if (example.kind === "handle") {
    body = (
      <span className={s.exWho}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className={s.exDot}>
          <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="12" cy="12" r="5.4" />
        </svg>
        <span className={s.exWhoText}>
          <b>{BOOK_CLUB.name}</b>
          <span>{example.handle}</span>
        </span>
      </span>
    );
  } else if (example.kind === "people") {
    body = (
      <span className={s.exPeople}>
        <span className={s.exFaces} aria-hidden="true">
          {BOOK_CLUB.people.map((p) => (
            <i key={p.initial + p.color} style={{ background: p.color }} />
          ))}
        </span>
        <span>
          <b>{example.count}</b> members
        </span>
      </span>
    );
  } else if (example.kind === "roles") {
    body = (
      <ul className={s.exRows}>
        {example.rows.map(([role, n]) => (
          <li key={role}>
            <span>{role}</span>
            <span>
              {n} {n === 1 ? "person" : "people"}
            </span>
          </li>
        ))}
      </ul>
    );
  } else {
    body = (
      <ol className={s.exRules}>
        {example.rows.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    );
  }
  return <div className={s.ex}>{body}</div>;
}

// Move: the book club changes hosts and keeps everyone. Not rendered on the page.
export function Move({ next }: { next: string }) {
  return (
    <Part id="lo-move" next={next} spec={MOVING} className={s.move} figure={FIGURES.move}>
      <div className={s.yard} data-room="yard" aria-hidden="true">
        <span className={s.far}>
          {FAR.map((f) => (
            <span
              key={`${f.x}-${f.y}`}
              className={s.farPlot}
              data-far={f.d}
              style={{ "--x": f.x, "--y": f.y, "--d": f.d } as CSSProperties}
            />
          ))}
        </span>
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

// A lexicon's name, which may break before each word in it, as at the
// capital of getModSubjectHistory, rather than wherever it runs out of room.
function humps(name: string): ReactNode {
  return name.split(/(?=[A-Z])/).map((part, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one name, in order
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

// Ways, the Get started part: the Start building card, the spec link under it, and beside them
// (under them on a narrow screen) the spec's lexicons, read at build time, each linking to its
// page. The section grows past a screen to hold them where the screen is short (.grows).
export function Ways({ next, lexicons = [] }: { next: string; lexicons?: DraftNames[] }) {
  const { build, spec } = WAYS;
  const listed = lexicons.filter((k) => k.names.length);
  return (
    <section id="lo-ways" className={`${s.part} ${s.grows}`} aria-labelledby="lo-ways-h">
      <div className={`${s.slide} ${s.ways}`}>
        <h2 id="lo-ways-h" className={s.waysTitle}>
          {WAYS.title}
          <span className={s.waysStop}>.</span>
        </h2>
        <div className={s.waysLeft}>
          <ul className={s.doors}>
            <li className={s.signal}>
              <Link
                href={build.href}
                className={s.door}
                aria-label={`${build.name}. ${build.line}`}
              >
                <Door name={build.name} line={build.line} go={build.go} />
              </Link>
            </li>
          </ul>
          <Link href={spec.href} className={s.waysSpec}>
            <span className={s.waysSpecName}>{spec.name}</span>
            <span className={s.waysSpecLine}>{spec.line}</span>
            <Icon name="arrow" size={26} />
          </Link>
        </div>
        {listed.length ? (
          <div className={s.lexicons}>
            <h3 id="lo-ways-lex" className={s.lexTitle}>
              {WAYS.lexicons.title}
            </h3>
            <div className={s.lexKinds}>
              {listed.map((kind) => (
                <div key={kind.title}>
                  <h4 className={s.lexKind}>{kind.title}</h4>
                  <ul className={s.lexNames}>
                    {kind.names.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>
                          <code>{humps(l.name)}</code>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link href={SPEC_LEXICONS_HREF} className={s.lexAll}>
              <span className={s.goWords}>{WAYS.lexicons.all}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : null}
        <Onward to={next} className={s.corner} />
      </div>
    </section>
  );
}

// A card's name, line and call to action. The `go` words get a span of their own so the hover
// underline stays under them and doesn't run into the arrow.
function Door({ name, line, go }: { name: string; line: string; go: string }) {
  return (
    <>
      <span className={s.doorName}>{name}</span>
      <span className={s.doorLine}>{line}</span>
      <span className={s.go} aria-hidden="true">
        <span className={s.goWords}>{go}</span> <span className={s.arrow}>→</span>
      </span>
    </>
  );
}
