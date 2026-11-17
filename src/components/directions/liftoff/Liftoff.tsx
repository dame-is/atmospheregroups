"use client";

import Link from "next/link";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/Icon";
import { CopyPrompt } from "@/components/prompt/CopyPrompt";
import { COPY, NAME } from "@/components/prompt/words";
import { site } from "@/lib/site";
import bo from "../breakout/breakout.module.css";
import { BAND, DOORS, EM, ONCE, SURF, SURF_LINE, SURF_NOTE, WAYS_TITLE } from "../breakout/copy";
import { Ending } from "../breakout/Ending";
import { Grid, Head } from "../breakout/Frame";
import { flex } from "../breakout/fonts";
import { Letters } from "../breakout/Letters";
import { easeInOut, easeOut, prefersReducedMotion, span } from "../breakout/useScene";
import { CHAPTERS } from "../orbit/data";
import { Box } from "./Box";
import { Built } from "./Built";
import { Clouds, type Ground, type Places, type Rect, setNight, TRAVEL } from "./clouds";
import { MOVE, MOVE_LINE } from "./copy";
import { Every } from "./Every";
import s from "./liftoff.module.css";
import { Pressure } from "./pressure";

// Liftoff: Breakout and Orbit as one page. From Breakout it takes the poster:
// the box that gives onto sky and field, one big statement to a screen, the
// grid, the type that moves along its width and weight, and the two doors.
// From Orbit it takes the way the page is read and who is in the picture: it
// plays on its own like a set of stories, with a bar that fills as each part
// plays, and Orbit's groups are there, acting out each statement. Each is a
// cloud (clouds.ts).
//
// The box is its own (Box.tsx). Breakout's is opened. This one is made worse
// while the group is in it, until the pressure bursts it (pressure.ts).
//
// Most of its wording is borrowed. The two parts of the opening say what
// Orbit's first two chapters say, and the statements and the doors are
// Breakout's (its copy.ts). Its own are the small print and the notices
// FriendCorp adds to the box, and the fifth part, where the group moves to
// another host, as in Orbit's fourth chapter (copy.ts). All of it is a draft
// for Dame to rewrite.
//
// The controls are Orbit's. Tap or click the right side of the picture to
// skip ahead and the left to go back while it keeps playing, or hold to
// pause. Back, Pause and Next sit in the bottom corner. Pause stops the
// picture where it is, as a hold does, until Play. Back and Next (or the
// arrow keys) and choosing a part from the bar play the part they land on
// and stop the story at its end, until Play. The button shows Pause while
// anything moves and Play once it's still, so it turns to Play by itself
// when a part stops at its end. It stops on the doors. With reduced motion
// it doesn't play by itself, and nothing moves: the same controls step
// through. On a touchscreen with the menu in the head, the bar only shows
// where you are and the strip under the head takes no taps, so a tap meant
// for the menu stays there.
//
// Under the two doors are the two other ways on: the docs, and the agent
// quick start, which copies `prompt` (src/content/prompts.ts) for someone to
// paste into their AI app. The ending has it too, and so does the head's menu
// on a phone.

// The six parts. `ms` is how long a part is on screen before the story moves
// on (the last one stays), and `play` how long its own type takes to play
// (in the fifth part, the group's trip to its new host as well).
// The first two share a layer, the box and what it opens onto; each of the
// rest is a layer that comes up over the one before.
const PARTS = [
  { label: "Boxed in", ms: 6500, play: 0, layer: 0 },
  { label: "Set free", ms: 9000, play: 0, layer: 0 },
  { label: "Built to last", ms: 8500, play: 2400, layer: 1 },
  { label: "Every app", ms: 9500, play: 2600, layer: 2 },
  { label: "Free to move", ms: 11000, play: 5200, layer: 3 },
  { label: "Two ways in", ms: 0, play: 0, layer: 4 },
] as const;
const LAST = PARTS.length - 1;
const LAYERS = 4;

// What each part says, for anyone who can't see it play.
const SAYS = [
  CHAPTERS[0].title,
  CHAPTERS[1].title,
  ONCE.line,
  SURF_LINE,
  MOVE_LINE,
  WAYS_TITLE,
] as const;

// What the groups are doing in each part, for screen readers. A draft, like
// the rest.
const FIGURES = [
  "The groups are shut in FriendCorp's box with the word, out of sight. FriendCorp keeps making the box worse: more small print comes up in its floor and notices are stuck over it, faster each time. The word has less and less room, and the box swells.",
  "The box has burst. The groups have risen out of it as clouds and float in the sky, each in its own color with its name under it.",
  "Overdue Book Club up close, a cloud made of three sheets: the back one is its members, the middle one its roles, and the front one, with a dot on it, its account. A dashed line round the cloud is its rules.",
  "Overdue Book Club's cloud rides along a band of app names, linked to the app under it.",
  "Overdue Book Club's cloud stands on Host A's plot of ground, lifts off and lands on Host B's. Two notes are left behind on Host A's plot: join requests and the moderation queue.",
  "The clouds have gone from the two doors.",
] as const;

// What is behind the clouds on each layer after the first (see clouds.ts).
const GROUNDS: readonly Ground[] = ["paper", "paper", "sky", "field", "none"];

// How long a layer takes to come up, in ms.
const WIPE_MS = 750;
// A press shorter than this is a tap; longer is a hold, which pauses.
const TAP_MS = 220;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Where an element is within the stage. Unlike its box on screen, this
// doesn't move while the layer it's on comes up.
function rectIn(el: HTMLElement, stage: HTMLElement): Rect {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

// Writes a custom property only when it has changed, so a still picture
// costs nothing to restyle.
function makeWriter() {
  const seen = new Map<HTMLElement, Map<string, string>>();
  return (el: HTMLElement, name: string, value: number) => {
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

// A layer after the first starts below the stage.
const BELOW = { "--in": 0 } as CSSProperties;

// Whether the story plays on from part to part, plays the part it's on and
// stops at its end (once the reader has taken the controls), or is paused,
// with everything in the picture stopped where it is. The button and the
// picture both go by this, so the button can't say one thing while the
// picture does another.
type Mode = "play" | "once" | "pause";

export function Liftoff({ prompt }: { prompt: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const crateRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const holdRef = useRef<HTMLDivElement>(null);
  const rideRef = useRef<HTMLSpanElement>(null);
  const yardRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLSpanElement>(null);
  const toRef = useRef<HTMLSpanElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const doorsRef = useRef<HTMLUListElement>(null);

  const [part, setPart] = useState(0);
  const [mode, setModeState] = useState<Mode>("play");
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Whether the script is running. Until it is, every layer can be reached:
  // without scripts they all stand in the page, one after another.
  const [live, setLive] = useState(false);

  // What the loop reads every frame.
  const partRef = useRef(0);
  const storyRef = useRef(0); // ms the current part has been on screen
  const animRef = useRef(0); // ms its own type has been playing
  const heldRef = useRef(false);
  const modeRef = useRef<Mode>("play");
  const kick = useRef(() => {});
  const press = useRef<{ at: number; x: number; y: number; dir: number } | null>(null);

  const playing = !reduced && mode === "play" && part < LAST;

  // The loop reads the mode as soon as it changes, not at the next render.
  const setMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setModeState(next);
  }, []);

  // Open a part and start its clock from the beginning.
  const open = useCallback((i: number) => {
    const next = Math.max(0, Math.min(LAST, i));
    partRef.current = next;
    storyRef.current = 0;
    animRef.current = 0;
    setPart(next);
    kick.current();
  }, []);

  // Pause stops everything in the picture where it is, as a held press does:
  // the box, the clouds and the type, as well as the story. Play starts it all
  // again from there, and moves on if the part had played to its end. It goes
  // by the mode the button showed when it was pressed.
  const toggle = () => setMode(mode === "pause" ? "play" : "pause");

  // Taps on the picture keep it playing, as in stories. Paused, the part a
  // tap lands on plays and the story stops at its end, as for Next, since a
  // part held still from its first frame would show half of the one before.
  const step = useCallback(
    (dir: number) => {
      if (modeRef.current === "pause") setMode("once");
      open(partRef.current + dir);
    },
    [open, setMode],
  );

  // Taking the controls plays the part they land on, so the box still bursts
  // on the way to the second part, and stops the story at its end, until Play.
  const jump = useCallback(
    (i: number) => {
      setMode("once");
      open(i);
    },
    [open, setMode],
  );

  // The picture and the clock, set up once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up once; open and setMode are stable
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const opening = openRef.current;
    const crate = crateRef.current;
    const hold = holdRef.current;
    const ride = rideRef.current;
    const yard = yardRef.current;
    const from = fromRef.current;
    const to = toRef.current;
    const deck = deckRef.current;
    const doors = doorsRef.current;
    const layers = layerRefs.current;
    if (
      !root ||
      !stage ||
      !canvas ||
      !opening ||
      !crate ||
      !hold ||
      !ride ||
      !yard ||
      !from ||
      !to ||
      !deck
    ) {
      return;
    }

    const isReduced = prefersReducedMotion();
    setReduced(isReduced);
    setLive(true);
    const family = getComputedStyle(root).getPropertyValue("--font-flex").trim();
    const clouds = new Clouds(canvas, {
      font: `${family ? `${family}, ` : ""}Arial, sans-serif`,
      reduced: isReduced,
      notes: ONCE.made,
    });
    const write = makeWriter();
    // The box, squeezed for as long as the first part lasts, and then burst.
    const pressure = new Pressure(opening, { reduced: isReduced, shut: PARTS[0].ms });
    let sky = 0; // how far the sky and the field have opened out behind it
    // How far up each layer is, 0 to 1. The first is always there.
    const ins = [1, 0, 0, 0, 0];
    let W = 1;
    let H = 1;
    let horizon = 0;
    let deckY = 0;
    let onDeck = 0;
    let onTop = 0;
    let ready = false;
    let gone = false;

    // On a touch screen each door's line is always showing, over its name.
    // Where a door hasn't the room for both, the doors are down to their
    // names. It's measured, not guessed from the screen's size, since it
    // turns on how the lines wrap.
    const always = window.matchMedia("(hover: none)");
    const fitDoors = () => {
      if (!doors) return;
      delete doors.dataset.names;
      if (!always.matches) return;
      const crowded = Array.from(doors.children).some((door) => {
        const line = door.querySelector('[data-door="line"]')?.getBoundingClientRect();
        const name = door.querySelector('[data-door="name"]')?.getBoundingClientRect();
        return line && name && line.height > 0 && line.bottom > name.top - 8;
      });
      if (crowded) doors.dataset.names = "";
    };

    // What is behind a point at height y: the topmost layer that has come up
    // that far, or the box's own paper until the sky and the field, which
    // open out from the horizon, have got there.
    const groundAt = (y: number): Ground => {
      for (let l = LAYERS; l >= 1; l--) {
        if (ins[l] > 0 && y >= H * (1 - easeInOut(ins[l]))) return GROUNDS[l];
      }
      const reach = sky * H;
      return y >= horizon - reach && y <= horizon + reach ? "open" : "paper";
    };

    // Tell the clouds where things are on the page.
    const measure = () => {
      const st = stage.getBoundingClientRect();
      if (st.width < 1 || st.height < 1) return;
      W = st.width;
      H = st.height;
      clouds.resize(W, H);
      pressure.measure(W, H);
      const m = Math.min(36, Math.max(16, W * 0.024));
      // Where the crate is laid out, which is where the word ends up. Shut,
      // the box is lifted from there to the middle of the room between the
      // parts' names and the words under it (.crate in liftoff.module.css).
      const box = { height: crate.offsetHeight };
      const top = crate.offsetTop;
      // The crate is as tall as the word's capitals, 0.711 of its size, and
      // shut in at its narrowest the word is 1.36 of its size wide.
      const shut = (box.height / 0.711) * 1.36;
      horizon = top + box.height;
      // Under the head, and the parts' names where they show.
      const skyTop = (W > 960 ? 78 : 60) + (W > 560 ? 4 : 0);
      // The frame stands out past the crate: the lid over it, and under it
      // the word's descender and the floor. The words start UNDER px below.
      const UNDER = 62;
      const over = top - pressure.above - skyTop;
      opening.style.setProperty("--lift", `${Math.max(0, (over - UNDER) / 2).toFixed(1)}px`);
      const places: Places = {
        box: { x: W / 2 - shut / 2, y: top, w: shut, h: box.height },
        sky: {
          x: m + 6,
          y: skyTop,
          w: W - 2 * m - 12,
          h: Math.max(48, top - skyTop - (W > 560 ? 36 : 22)),
        },
        hold: rectIn(hold, stage),
        ride: rectIn(ride, stage),
        move: { room: rectIn(yard, stage), from: rectIn(from, stage), to: rectIn(to, stage) },
      };
      clouds.place(places);
      const d = rectIn(deck, stage);
      deckY = d.y + d.h / 2;
      fitDoors();
    };

    let inView = true;
    let half = true;
    let pageVisible = document.visibilityState === "visible";

    const tick = (dt: number) => {
      const now = partRef.current;
      const mode = modeRef.current;
      // The clocks stop for a press held on the picture, and for Pause.
      const isHeld = heldRef.current || mode === "pause";
      if (!isHeld) animRef.current += dt;
      const advancing = ready && !isReduced && !isHeld && now < LAST && half && pageVisible;
      // Back at the start, the first part's time begins once the box is whole again.
      if (advancing && !(now === 0 && pressure.rewinding)) storyRef.current += dt;

      // The box: squeezed while the story is on its first part, burst once
      // it has moved on.
      pressure.step(dt, now >= 1, isHeld || !ready);
      sky = pressure.sky;

      // The layers come up, or go back down, and stop where they are while
      // the clocks do.
      const layer = PARTS[now].layer;
      for (let l = 1; l <= LAYERS; l++) {
        const to = layer >= l ? 1 : 0;
        if (isReduced) ins[l] = to;
        else if (!isHeld && ins[l] !== to) {
          const d = dt / WIPE_MS;
          ins[l] = to ? Math.min(1, ins[l] + d) : Math.max(0, ins[l] - d);
        }
        const el = layers[l];
        if (el) write(el, "--in", easeInOut(ins[l]));
      }

      // Each statement's type: finished once it has been passed, at its
      // start until it's reached, and playing while it's the one showing.
      const played = (i: number) => {
        if (isReduced || now > i) return 1;
        return now === i ? clamp01(animRef.current / PARTS[i].play) : 0;
      };
      const ms = PARTS[now].ms;
      const fill = isReduced || !ms ? 1 : Math.min(1, storyRef.current / ms);
      const [, lasting, surf, move] = layers;
      if (lasting) {
        const p = played(2);
        write(lasting, "--w", span(p, 0.08, 0.78));
        write(lasting, "--note", easeOut(span(p, 0.7, 0.9)));
      }
      if (surf) {
        const p = played(3);
        write(surf, "--a", easeOut(span(p, 0, 0.55)));
        write(surf, "--a2", easeOut(span(p, 0.2, 0.8)));
        // The band coasts in, then keeps drifting under the group riding it.
        write(surf, "--b", easeOut(p) + (now === 3 ? fill * 0.5 : now > 3 ? 0.5 : 0));
      }
      if (move) {
        // The first line as the group leaves, what it leaves behind as it
        // goes, and the second line as it lands.
        const p = played(4);
        const lands = TRAVEL.start + TRAVEL.length;
        write(move, "--t1", easeOut(span(p, 0.02, TRAVEL.start + 0.12)));
        write(move, "--left", easeOut(span(p, TRAVEL.start + 0.08, TRAVEL.start + 0.2)));
        write(move, "--land", easeOut(span(p, lands - 0.02, lands + 0.08)));
        write(move, "--t2", easeOut(span(p, lands, lands + 0.22)));
      }

      // The bar, and whether the controls and the parts' names are on a
      // color or on paper.
      write(root, "--fill", fill);
      const dark = (y: number) => {
        const g = groundAt(y);
        return g === "open" || g === "sky" || g === "field" ? 1 : 0;
      };
      const k = isReduced ? 1 : 1 - Math.exp(-dt / 90);
      onDeck += (dark(deckY) - onDeck) * k;
      onTop += (dark(64) - onTop) * k;
      write(root, "--on", onDeck);
      write(root, "--on-top", onTop);

      clouds.step(dt / 1000, {
        scene: now,
        released: pressure.released,
        play: now >= 2 && now <= 4 ? played(now) : 0,
        story: fill,
        held: isHeld,
        groundAt,
      });

      // At the end of a part the story moves on, or, once the reader has
      // taken the controls, stops there until Play.
      if (advancing && ms && fill >= 1) {
        if (mode === "play") open(now + 1);
        else setMode("pause");
      }
    };

    // One loop drives everything. With reduced motion it draws a frame when
    // something changes, and otherwise rests.
    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      tick(dt);
      if (!isReduced && inView && pageVisible && !gone) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const start = () => {
      if (!raf && !gone && inView && pageVisible) raf = requestAnimationFrame(frame);
    };
    kick.current = start;

    const ro = new ResizeObserver(() => {
      measure();
      start();
    });
    ro.observe(stage);
    // The story only plays while most of it is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        half = entry.intersectionRatio >= 0.5;
        start();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(stage);
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Wait for the typeface, but not for long, so the letters don't jump
    // mid-push and the clouds know where the word ends up.
    const begin = () => {
      if (ready || gone) return;
      ready = true;
      measure();
      start();
    };
    const timer = window.setTimeout(begin, 1200);
    document.fonts?.ready.then(() => {
      if (gone) return;
      // Come late, the typeface throws out what was measured without it,
      // such as where the box's small print has to wrap.
      if (ready) measure();
      else begin();
    });

    // Where a mouse is over the picture: the clouds' sheets lean a little
    // toward it. A finger isn't over the picture until it taps, so not there.
    const leans = !isReduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const st = stage.getBoundingClientRect();
      clouds.point((e.clientX - st.left) / st.width - 0.5);
    };
    const onLeave = () => clouds.point(0);
    if (leans) {
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
    }

    // Day or night. The page's colors follow the theme by themselves; the
    // clouds are drawn, so they're told. --night is set on the root element
    // (globals.css) by the switch.
    const hour = () => {
      const night = getComputedStyle(document.documentElement).getPropertyValue("--night");
      setNight(night.trim() === "1");
      start();
    };
    const themed = new MutationObserver(hour);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    hour();

    measure();
    open(0);

    return () => {
      gone = true;
      themed.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      kick.current = () => {};
    };
  }, []);

  // Arrow keys step through, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        jump(partRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jump(partRef.current - 1);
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
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    else if (performance.now() - p.at < TAP_MS && Math.hypot(dx, dy) < 12) step(p.dir);
  };
  const onCancel = () => {
    press.current = null;
    release();
  };

  const replay = () => {
    setMode("play");
    open(0);
  };

  const setLayer = (l: number) => (el: HTMLDivElement | null) => {
    layerRefs.current[l] = el;
  };

  return (
    <main
      ref={rootRef}
      className={`${flex.variable} ${bo.root} ${s.root}`}
      data-part={part}
      data-held={held || undefined}
    >
      <Grid />
      <Head href="/" toggle prompt={prompt}>
        <ol className={s.segs} aria-label="The story, in six parts">
          {PARTS.map((p, i) => (
            <li key={p.label}>
              <button
                type="button"
                className={s.seg}
                onClick={() => jump(i)}
                data-state={i < part ? "done" : i === part ? "now" : "next"}
                aria-current={part === i ? "step" : undefined}
                aria-label={`${i + 1}. ${p.label}`}
              >
                <span className={s.track} aria-hidden="true">
                  <span className={s.fill} />
                </span>
                <span className={s.segLabel} aria-hidden="true">
                  {p.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </Head>

      <section ref={stageRef} id="bo-top" className={s.stage} aria-label="The story">
        {/* Parts one and two: the box, and what it opens onto. */}
        <div ref={openRef} className={`${s.slide} ${s.open}`} inert={live && part > 1}>
          <h1 className={bo.srOnly}>
            {site.name}: groups out of someone else's app and onto the open network.
          </h1>
          <div ref={crateRef} className={s.crate}>
            <Box />
          </div>
          <div className={s.says}>
            <div className={`${s.say} ${s.before}`} aria-hidden={live && part !== 0}>
              <h2 className={s.title}>{CHAPTERS[0].title}</h2>
              <p className={s.sub}>{CHAPTERS[0].body}</p>
            </div>
            <div className={`${s.say} ${s.after}`} aria-hidden={live && part === 0}>
              <h2 className={s.title}>{CHAPTERS[1].title}</h2>
              <p className={s.sub}>{CHAPTERS[1].body}</p>
            </div>
          </div>
        </div>

        {/* Part three: no more starting over. */}
        <div
          ref={setLayer(1)}
          className={`${s.slide} ${s.lasting}`}
          style={BELOW}
          inert={live && part !== 2}
        >
          <h2 className={s.lastingType} aria-label={ONCE.line}>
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
            <div ref={holdRef} className={s.hold} aria-hidden="true" />
          </div>
        </div>

        {/* Part four: surf the web, together. */}
        <div
          ref={setLayer(2)}
          className={`${s.slide} ${s.surf}`}
          style={BELOW}
          inert={live && part !== 3}
        >
          <h2 className={s.surfType} aria-label={SURF_LINE}>
            <span className={`${s.surfLine} ${s.surfFirst}`} aria-hidden="true">
              <span className={s.surfWord}>{SURF.lead}</span>{" "}
              <span className={s.surfWord}>{SURF.rest}</span>
            </span>
            <span ref={rideRef} className={s.ride} aria-hidden="true" />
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
        </div>

        {/* Part five: moving day. The group moves to another host. */}
        <div
          ref={setLayer(3)}
          className={`${s.slide} ${s.move}`}
          style={BELOW}
          inert={live && part !== 4}
        >
          <div ref={yardRef} className={s.yard} aria-hidden="true">
            {MOVE.hosts.map((host, k) => (
              <div key={host.at} className={s.host}>
                <span ref={k ? toRef : fromRef} className={s.plot}>
                  {k ? null : (
                    <span className={s.left}>
                      {MOVE.left.map((thing) => (
                        <span key={thing} className={s.leftNote}>
                          {thing}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
                <span className={s.hostName}>{host.name}</span>
                <span className={s.hostAt}>{host.at}</span>
                <span className={s.hostNote}>{host.note}</span>
              </div>
            ))}
          </div>
          <h2 className={s.moveType} aria-label={MOVE_LINE}>
            {MOVE.lines.map((line) => (
              <span key={line} className={s.moveLine} aria-hidden="true">
                {line}
                <span className={s.moveStop}>.</span>
              </span>
            ))}
          </h2>
          <p className={s.note}>{MOVE.note}</p>
        </div>

        {/* Part six: the two doors, the sky over the field. */}
        <div
          ref={setLayer(4)}
          className={`${s.slide} ${s.ways}`}
          style={BELOW}
          inert={live && part !== LAST}
        >
          <h2 className={s.waysTitle}>{WAYS_TITLE}</h2>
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
              <Arrow to="right" />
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

        <canvas
          ref={canvasRef}
          className={s.clouds}
          role="img"
          aria-label={`The groups in the picture. ${FIGURES[part]}`}
        />

        {part < LAST ? (
          <div className={s.tap} aria-hidden="true">
            {[-1, 1].map((dir) => (
              <div
                key={dir}
                className={s.zone}
                onPointerDown={onDown(dir)}
                onPointerUp={onUp}
                onPointerCancel={onCancel}
              />
            ))}
          </div>
        ) : null}

        <div ref={deckRef} className={s.deck}>
          <button
            type="button"
            className={s.btn}
            onClick={() => jump(partRef.current - 1)}
            disabled={part === 0}
            aria-label="Back"
          >
            <Arrow to="left" />
          </button>
          {part === LAST ? (
            <button type="button" className={`${s.btn} ${s.wide}`} onClick={replay}>
              <Sign kind="replay" />
              Play it again
            </button>
          ) : reduced ? null : (
            <button
              type="button"
              className={s.btn}
              onClick={toggle}
              aria-label={mode === "pause" ? "Play" : "Pause"}
            >
              <Sign kind={mode === "pause" ? "play" : "pause"} />
            </button>
          )}
          {part === LAST ? (
            <a className={s.btn} href="#lo-more" aria-label="Go to the next part of the page">
              <Arrow to="down" />
            </a>
          ) : (
            <button
              type="button"
              className={`${s.btn} ${s.wide}`}
              onClick={() => jump(partRef.current + 1)}
            >
              Next
              <Arrow to="right" />
            </button>
          )}
        </div>

        {/* Says each part aloud once the story is in the reader's hands. */}
        <p className={bo.srOnly} aria-live="polite">
          {playing ? "" : `${part + 1} of ${PARTS.length}. ${SAYS[part]}`}
        </p>
      </section>

      <div id="lo-more">
        <Every />
        <Built />
        <Ending plays projects prompt={prompt} />
      </div>
    </main>
  );
}

const ARROWS = {
  left: "M13 8H3M7.2 3.8 3 8l4.2 4.2",
  right: "M3 8h10M8.8 3.8 13 8l-4.2 4.2",
  down: "M8 2.5v10M3.8 8.5 8 12.7l4.2-4.2",
};

function Arrow({ to }: { to: keyof typeof ARROWS }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d={ARROWS[to]} fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Sign({ kind }: { kind: "play" | "pause" | "replay" }) {
  if (kind === "pause") {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    );
  }
  if (kind === "play") {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M4.5 2.8v10.4L13 8Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
