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
import {
  HOLDS,
  type HoldExample,
  LASTING_WORDS,
  MADE,
  MOVE,
  MOVE_LINE,
  SURF,
  SURF_KINDS,
  SURF_KINDS_NOTE,
  SURF_LINE,
  WAYS,
} from "./copy";
import { easeOut, span } from "./ease";
import { Letters } from "./Letters";
import s from "./liftoff.module.css";
import { Onward } from "./Onward";
import { outBack } from "./pressure";
import { STEPS, startShare } from "./start";

// Liftoff's parts after the opening (Liftoff.tsx), one statement to a screen
// in the page's ordinary flow, scrolled to like any page's sections. Since
// 2026-11-24 the organizers' "Same group, every app." comes first
// (EveryApp.tsx), and then the ones here, with others in files of their own
// between them:
//
//   no more starting over, the book club held still with a note on each
//     thing its account holds
//   then the slider, the groups in FriendCorp's app and out under the sky
//     (Itself.tsx)
//   surf the web, together, the book club riding a band of the kinds of
//     groups there are
//   then the app makers' part (Bring.tsx)
//   get started, with two ways to do it: read the spec, and start building,
//     which goes to the page that says what to read and copies the prompt
//
// Moving day, change hosts, keep everyone, the book club moving to another
// host, was the fourth until 2026-11-24. The launch took it off the landing
// page, and it was lent to the community organizers' page until that page
// was taken out of the repo on 2026-11-30. It stays here as Move, shown
// nowhere, kept for later.
//
// The two parts for the ways in began on pages of their own: the same group
// in one app after another, for community organizers (EveryApp.tsx), and the
// part for app makers (Bring.tsx).
//
// Each of the first three plays once, when a third of the screen has
// scrolled to it (start.ts): its type comes in, and the book club comes down into its place on
// its own canvas (clouds.ts) and acts the statement out. It keeps moving for
// as long as the part was on screen when the landing page played as a set of
// stories, then slows to a stop and stays still. Its clock only runs while
// it's on screen, so it waits for anyone who scrolls away part way through.
// Parts three and five don't stop. Held still, the book club hovers in place
// for as long as it's on screen, and each of the four things its account
// holds can be picked out, with a card that says what it is. Riding the band,
// it bobs and the dots keep running along its lines for as long as it's on
// screen, and once the ride is over a mouse draws it along the band.
// A part that's already on screen or above it when the page loads, as after
// a reload half way down, is shown played and at rest. With reduced motion
// every part is shown that way and nothing moves, and asked for while the
// page is open (src/lib/motion.ts) each part is set up again that way.
// Without scripts the CSS shows each part played, without the cloud.
//
// The wording is in copy.ts, all of it a draft for Dame to rewrite.

// What the book club is doing in each part, for screen readers. A draft, like
// the rest.
const FIGURES = {
  lasting:
    "Overdue Book Club up close, a cloud made of three sheets: the back one is its members, the middle one its roles, and the front one, with a dot on it, its account. A dashed line round the cloud is its rules. Further off, smaller and paler, other groups float round it.",
  surf: "Overdue Book Club's cloud rides along a band naming kinds of groups: friends, neighborhoods, book clubs, fandoms, run clubs and more. Two lines run down from it to the band, with dots going down one and up the other. Further off, smaller and paler, other groups float in the sky.",
  move: "Overdue Book Club's cloud stands on Host A's plot of ground, and two notices go up on the plot: prices going up, and closing in March. The cloud lifts off, leaves them there, and lands on Host B's plot. Further off, smaller and paler, other groups stand on other hosts' plots.",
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
  /** How long its own type takes to play, in ms (in part four, the group's
   *  trip to its new host as well). */
  play: number;
  /** How long it moves for before it slows to a stop, in ms. */
  ms: number;
  /** Where the cloud goes, measured from the part. */
  place: (root: HTMLElement) => Places;
  /** Whether it keeps moving while it's on screen, at full speed, instead of
   *  slowing to a stop once its time is up. */
  idle?: boolean;
  /** The part's own custom properties, for how far its type has played (`p`)
   *  and how far through its time it is (`fill`), each 0 to 1. They go on
   *  its slide, which is where its class gives them their values without
   *  scripts: written on the part, the slide's own would win. */
  write: (slide: HTMLElement, put: Put, p: number, fill: number) => void;
}

// Sociable, durable, and portable: a wave of weight through the type, then the notes.
const LASTING: Spec = {
  scene: 2,
  ground: "field",
  play: 2400,
  ms: 8500,
  idle: true,
  // On a phone, or a tablet held upright, the card on one of the four comes
  // up over the bottom of the cloud's room, and the cloud makes way for it,
  // above it. The other groups
  // float round it under the statement, from the top of the cloud's room
  // down, clear of the note and the way on.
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

// Surf the web, together: the two halves of the line from either side. The
// band coasts in, then drifts under the group riding it, and comes to a stop
// as the ride ends. The group doesn't: it bobs, and the dots keep running
// down and up its lines, for as long as it's on screen. On a computer it
// then drifts along the band toward the mouse (RIDING, below).
const SURFING: Spec = {
  scene: 3,
  ground: "sky",
  play: 2600,
  ms: 9500,
  idle: true,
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

// Further off, more hosts, each with a group of its own on it: there are more
// hosts than these two, and more groups on them. They give the room over the
// two plots some depth. `d` is how near each is, as a share of the size of
// Host A's and Host B's, so the further one is smaller, paler and higher up.
// `x` is where its plot starts across the yard and `y` where its ground is
// down it, in percent. The plots are drawn here, without names, and the
// groups on them by clouds.ts, which comes to them in the same order.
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

// A part's clocks and its cloud, set up once, and again if the reader asks
// for more motion or less.
function usePart(spec: Spec, hooks?: Hooks) {
  const rootRef = useRef<HTMLElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Null until the page knows (useReducedMotion.ts).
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

    // It plays once a third of the screen is taken up by it (start.ts).
    // The browser can hand over more than one change at a time, oldest first,
    // so it goes by the last one.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting;
        if (elapsed === null && entry.intersectionRatio >= startShare(root)) elapsed = 0;
        if (running() && !raf) raf = requestAnimationFrame(frame);
      },
      { threshold: STEPS },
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

// One part: a screen of its own, with the cloud's canvas over it. The part
// is the container its type and the short-screen rules go by (cqh, @container
// in liftoff.module.css), so it has no padding of its own: the slide inside it
// has the padding, as the opening's does, and the container stays a whole
// screen. The way on to `next`, the part after it, is in the slide's bottom
// corner, in the slide's colors.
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

// Part three: no more starting over. The four things the group's account
// holds are named beside its cloud, and each name is a button. Pointing at a
// name, or at the part of the cloud it names, picks that part out on the
// cloud; picking it, or tapping the part, opens a card on it: what it is, how
// it looks in the book club and where the docs say more. Esc, the card's own
// button or a tap anywhere else closes it. Other groups float further off
// round it, smaller and paler (AROUND in clouds.ts).
//
// The names are in the order of the cloud, back to front, and then the line
// round it. Each is its place in MADE, which is the order of the notes.
const KEYS = [1, 2, 0, 3] as const;

export function Lasting({ next }: { next: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const base = useId();
  const keysRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // What the cloud goes by, for its handlers: the part under the pointer, the
  // one whose name has the keyboard and the one whose card is open, in that
  // order. `show` tells the cloud.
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
        // A mouse picks out what it's over, and the sheets lean toward it. A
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
        // A click or a tap on the cloud opens that part's card, or closes it
        // if it's open. Anywhere else, it closes the card. The names and the
        // card see to their own.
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
      // The names go where the cloud puts its notes, and come on with them.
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

  // The cloud keeps the open card's part picked out, and on a phone makes way
  // for the card. The card takes the keyboard as it opens, so its link and
  // its button come next.
  useEffect(() => {
    now.current.open = open;
    now.current.show(true);
    if (open !== null) cardRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Closing from the card, or with Esc, gives the keyboard back to the name.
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
            <Link href={hold.more.href} className={s.cardMore}>
              {hold.more.label}
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path
                  d="M3 8h10M8.8 3.8 13 8l-4.2 4.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
            </Link>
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
  return (
    <div className={s.ex}>
      {body}
      <p className={s.exNote}>{example.note}</p>
    </div>
  );
}

// Part four: surf the web, together, over a band of the kinds of groups there
// are (SURF_KINDS in copy.ts). Once the book club has ridden the band,
// a mouse over the part draws it along the band to under the mouse, and when
// the mouse goes it stays where it got to (Clouds.follow). Most people get
// here scrolling with the mouse standing still, which moves no pointer, so a
// scroll with a wheel or a trackpad over the part says where the mouse is
// too. A finger doesn't draw it: on a phone it stays at the end of its ride.
// Nor does anything with reduced motion, where the cloud stays in the middle.
const RIDING: Hooks = {
  start: (clouds, root) => {
    if (prefersReducedMotion()) return () => {};
    const at = (e: MouseEvent) => clouds.follow(e.clientX - root.getBoundingClientRect().left);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") at(e);
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("wheel", at, { passive: true });
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("wheel", at);
    };
  },
};

export function Surf({ next }: { next: string }) {
  return (
    <Part
      id="lo-surf"
      next={next}
      spec={SURFING}
      className={s.surf}
      figure={FIGURES.surf}
      hooks={RIDING}
    >
      <h2 id="lo-surf-h" className={s.surfType} aria-label={SURF_LINE}>
        <span className={`${s.surfLine} ${s.surfFirst}`} aria-hidden="true">
          <span className={s.surfWord}>{SURF.lead}</span>{" "}
          <span className={s.surfWord}>{SURF.rest}</span>
        </span>
        <span className={s.ride} data-room="ride" aria-hidden="true" />
        <span className={s.band} aria-hidden="true">
          <span className={s.drift}>
            {["a", "b", "c", "d"].flatMap((copy) =>
              SURF_KINDS.map((item) => (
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
      <p className={s.note}>{SURF_KINDS_NOTE}</p>
    </Part>
  );
}

// Moving day. The group moves to another host. Not on the landing page since
// the launch took it off, and shown nowhere now; kept for later.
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

// The last part: get started (WAYS in copy.ts). Start building comes first,
// as the one card, in signal mustard. Under it, as wide and smaller, the way
// to the spec, in the paper's warm grey: its name over its line, with an
// arrow, drawn as the way to Start building is in the phone menu. Dame put
// Start building first on 2026-12-01; before, the spec was the card and a
// button under it copied the agent prompt. Until 2026-11-25 building with
// your agent was a card of its own, the sky's, beside the spec's. Beside
// them, or under them on a narrower screen, the lexicons the spec defines,
// `lexicons`, read from the spec's files where the page is built, each a
// link to its page. The part grows to hold them where the screen is short.
// The way down to `next` is in the corner.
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

// What's in a way: its name, its line, and what it does, with an arrow
// beside that. The words are in a span of their own so the underline on
// hover stays under them and doesn't run into the arrow's box.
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
