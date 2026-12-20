"use client";

import { memo, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { out } from "@/components/site/NewTab";
import { flex } from "@/lib/fonts";
import { GET_STARTED } from "@/lib/nav";
import type { DraftNames } from "@/lib/proposal";
import { site } from "@/lib/site";
import { Box } from "./Box";
import { Bring } from "./Bring";
import { Built, HAS_PROJECTS } from "./Built";
import { Clouds, type Ground, SKY_IN, setNight } from "./clouds";
import { EVERY, OPENING, START } from "./copy";
import { EveryApp } from "./EveryApp";
import { Head } from "./Frame";
import bo from "./frame.module.css";
import { Itself } from "./Itself";
import s from "./liftoff.module.css";
import { Onward } from "./Onward";
import { Lasting, makeWriter, Ways } from "./Parts";
import { Pressure } from "./pressure";
import { Surf } from "./Surf";
import { hasSeen, markSeen } from "./seen";

// Liftoff, the landing page. The opening plays once: the groups are shut in FriendCorp's box
// (Box.tsx) until it bursts (pressure.ts), then rise out of it as clouds (clouds.ts). Later
// visits and reduced motion open on the sky (seen.ts). The parts below it are in Below.

// The opening's two parts. `ms` is how long the first is on screen before the box bursts; the
// second stays. The squeeze is timed for 6500 ms and scaled to fit (SPAN in pressure.ts). 4800
// keeps it under five seconds (WCAG 2.2.2, motion that starts on its own).
const PARTS = [
  { label: "Boxed in", ms: 4800 },
  { label: "Set free", ms: 0 },
] as const;
const LAST = PARTS.length - 1;

// What each part says, for anyone who can't see it play.
const SAYS = [OPENING[0].title, OPENING[1].title] as const;

// What the groups are doing in each part, for screen readers.
const FIGURES = [
  "The groups are shut in FriendCorp's app with the word, out of sight. The app is a window, and FriendCorp keeps making it worse: an ad and bars that sell upgrades come down over the word, notices pop up over it, and more small print comes up along the bottom, faster each time. The word has less and less room, and the window swells.",
  "The window has burst. The groups have risen out of it as clouds and float in the sky, each in its own color with its name under it. Further off, smaller and paler, other groups float among them.",
] as const;

// How the clouds come to rest after the burst, in seconds since they left the box: full pace
// until `from`, stopped by `to`, when the last far-off group is in (SKY_IN), the last thing that
// moves. At `done` the loop stops drawing. A mouse over the picture keeps it drawn for `stir` s.
const SETTLE = { from: 1.5, to: SKY_IN, done: SKY_IN + 0.3, stir: 1.5 } as const;

// Whether the opening plays or is paused. The control and the loop both read it, so they can't
// disagree. Only the squeeze can be paused: once the box has burst the control offers Replay.
// It holds the opening only; the parts below run their own clocks.
type Mode = "play" | "pause";

export function Liftoff({
  foot,
  lexicons,
}: {
  foot?: ReactNode;
  /** The spec's lexicons for Ways, read at build time. */
  lexicons?: DraftNames[];
}) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const crateRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  const [part, setPart] = useState(0);
  const [mode, setModeState] = useState<Mode>("play");
  // Null until the reduced motion setting is known.
  const still = useReducedMotion();
  const reduced = still === true;
  // Whether the script is running. Until it is, both parts' words stay readable, and without
  // scripts the group is shown already out.
  const [live, setLive] = useState(false);

  // What the loop reads every frame.
  const partRef = useRef(0);
  const storyRef = useRef(0); // ms the current part has been on screen
  const modeRef = useRef<Mode>("play");
  const kick = useRef(() => {});

  const playing = !reduced && mode === "play" && part < LAST;

  // The loop reads these as soon as they change, not at the next render.
  const setMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setModeState(next);
  }, []);

  // Opens a part and restarts its clock. Reaching the burst marks the box as seen.
  const open = useCallback((i: number) => {
    const next = Math.max(0, Math.min(LAST, i));
    partRef.current = next;
    storyRef.current = 0;
    setPart(next);
    if (next === LAST) markSeen();
    kick.current();
  }, []);

  // After the burst the control is Replay: the box runs back (pressure.ts) and the opening
  // starts over, even while the clouds are still rising. Before it, Pause and Play.
  const burst = part === LAST;
  const control = () => {
    if (partRef.current === LAST) {
      setMode("play");
      open(0);
      return;
    }
    setMode(mode === "pause" ? "play" : "pause");
    kick.current();
  };

  // Sets up the picture and the clock, and again when the reduced motion setting changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up by the motion; open is stable
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const opening = openRef.current;
    const crate = crateRef.current;
    const deck = deckRef.current;
    if (still === null || !stage || !canvas || !opening || !crate || !deck) return;

    const isReduced = still;
    // Opens burst with reduced motion, after a visit that saw the burst, or when set up again
    // after the burst.
    const seen = isReduced || hasSeen() || partRef.current === LAST;
    setLive(true);
    const family = getComputedStyle(stage).getPropertyValue("--font-flex").trim();
    const clouds = new Clouds(canvas, {
      font: `${family ? `${family}, ` : ""}Arial, sans-serif`,
      reduced: isReduced,
    });
    const write = makeWriter();
    // The box, squeezed for as long as the first part lasts, and then burst.
    const pressure = new Pressure(opening, { reduced: isReduced, shut: PARTS[0].ms });
    let sky = 0; // how far the sky and the field have opened out behind it
    let W = 1;
    let H = 1;
    let horizon = 0;
    let deckY = 0;
    // How far the bottom row stands on the field rather than paper, 0 to 1, written as --on
    // (liftoff.module.css). Already 1 when it opens on the sky.
    let onDeck = seen ? 1 : 0;
    let ready = false;
    let gone = false;

    // What is behind a point at height y: paper until the sky and the field, opening out from
    // the horizon, reach it.
    const groundAt = (y: number): Ground => {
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
      // The crate is laid out where the word ends up. While shut, the box is lifted by --lift
      // to the middle of the room between the head and the words (.crate in liftoff.module.css).
      const box = { height: crate.offsetHeight };
      const top = crate.offsetTop;
      // The crate is as tall as the word's capitals, 0.711 of its size, and
      // shut in at its narrowest the word is 1.36 of its size wide.
      const shut = (box.height / 0.711) * 1.36;
      horizon = top + box.height;
      // Just under the running head.
      const skyTop = W > 560 ? 64 : 60;
      // The window stands out past the crate: its top bar and its tabs over
      // it, and under it the word's descender and the window's bottom. The
      // words start UNDER px below.
      const UNDER = 62;
      const over = top - pressure.above - skyTop;
      opening.style.setProperty("--lift", `${Math.max(0, (over - UNDER) / 2).toFixed(1)}px`);
      clouds.place({
        box: { x: W / 2 - shut / 2, y: top, w: shut, h: box.height },
        sky: {
          x: m + 6,
          y: skyTop,
          w: W - 2 * m - 12,
          h: Math.max(48, top - skyTop - (W > 560 ? 36 : 22)),
        },
      });
      deckY = deck.offsetTop + deck.offsetHeight / 2;
    };

    let inView = true;
    let after = 0; // s since the box burst
    let stirred = 0; // ms since a mouse last moved over the picture
    let half = true;
    let pageVisible = document.visibilityState === "visible";

    const tick = (dt: number) => {
      const now = partRef.current;
      // The clocks stop for Pause, and wait for the typeface.
      const held = modeRef.current === "pause";
      const advancing = ready && !isReduced && !held && now < LAST && half && pageVisible;
      // Back at the start, the first part's time begins once the box is whole again.
      if (advancing && !(now === 0 && pressure.rewinding)) storyRef.current += dt;

      // The box: squeezed while the opening is on its first part, burst once
      // it has moved on, and run back to the start for Replay.
      pressure.step(dt, now >= 1, held || !ready);
      sky = pressure.sky;

      // Eases --on toward the ground under the bottom row.
      const k = isReduced ? 1 : 1 - Math.exp(-dt / 90);
      onDeck += ((groundAt(deckY) === "open" ? 1 : 0) - onDeck) * k;
      write(stage, "--on", onDeck);

      const ms = PARTS[now].ms;
      const fill = isReduced || !ms ? 1 : Math.min(1, storyRef.current / ms);
      // Out of the box, the clouds slow to a stop. Shut in again, for Replay,
      // they'll rise at full pace once more.
      if (!pressure.released) after = 0;
      else if (ready && !held) after += dt / 1000;
      const slow = Math.min(1, Math.max(0, (after - SETTLE.from) / (SETTLE.to - SETTLE.from)));
      clouds.step(dt / 1000, {
        scene: now,
        released: pressure.released,
        play: 0,
        story: fill,
        held: held || !ready,
        pace: 1 - slow * slow * (3 - 2 * slow),
        groundAt,
      });

      // At the end of the first part the box bursts.
      if (advancing && ms && fill >= 1) open(now + 1);
    };

    // One loop drives everything. With reduced motion it draws a frame only when something
    // changes. Paused, or come to rest after the burst, it draws only while a mouse moves over
    // the picture or something else changes.
    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      if (gone) return;
      raf = 0;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      tick(dt);
      stirred += dt;
      const over = partRef.current === LAST && after >= SETTLE.done;
      const resting = modeRef.current === "pause" || (over && stirred >= SETTLE.stir * 1000);
      // The burst in tick() may have asked for the next frame already; one chain only.
      if (!raf && !isReduced && !resting && inView && pageVisible) {
        raf = requestAnimationFrame(frame);
      } else if (!raf) last = 0;
    };
    const start = () => {
      if (!raf && !gone && inView && pageVisible) raf = requestAnimationFrame(frame);
    };
    kick.current = start;

    // ResizeObserver fires once on observe, right after the first measure(), so only
    // re-measure on a real size change.
    const ro = new ResizeObserver(() => {
      const st = stage.getBoundingClientRect();
      if (st.width !== W || st.height !== H) measure();
      start();
    });
    ro.observe(stage);
    // The story clock waits for half the stage to be on screen (`half`); the loop, and the
    // squeeze with it, runs while any of it is. IntersectionObserver may batch entries; the last
    // is current.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting;
        half = entry.intersectionRatio >= 0.5;
        start();
      },
      // A stage that only touches the viewport's edge isn't in view.
      { threshold: [0, 0.5], rootMargin: "-1px 0px" },
    );
    io.observe(stage);
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Wait up to 1.2 s for the webfont, so the letters don't jump mid-squeeze and the clouds
    // know where the word ends up. If it was already loaded at the first measure, as on a
    // return visit, there's no need to re-measure.
    const typeIn = document.fonts?.status === "loaded";
    const begin = () => {
      if (ready || gone) return;
      ready = true;
      if (!typeIn) measure();
      start();
    };
    const timer = window.setTimeout(begin, 1200);
    document.fonts?.ready.then(() => {
      if (gone) return;
      // A webfont that loads after the timeout changes the word's width: re-measure once the
      // font loads.
      if (ready) measure();
      else begin();
    });

    // A mouse over the picture leans the clouds' sheets toward it. Only for a fine pointer that
    // hovers: a finger has no position until it taps.
    const leans = !isReduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const st = stage.getBoundingClientRect();
      clouds.point((e.clientX - st.left) / st.width - 0.5);
      stirred = 0;
      start();
    };
    const onLeave = () => {
      clouds.point(0);
      stirred = 0;
      start();
    };
    if (leans) {
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
    }

    // Theme: canvas colors don't follow CSS, so on each data-theme change read --night (set on
    // <html> in globals.css) and pass it to setNight().
    const hour = () => {
      const night = getComputedStyle(document.documentElement).getPropertyValue("--night");
      setNight(night.trim() === "1", stage);
      start();
    };
    const themed = new MutationObserver(hour);
    themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    hour();

    measure();
    // Seen before, it opens after the burst, with the clouds rising.
    if (seen) {
      pressure.skip();
      open(LAST);
    } else {
      open(0);
    }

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
  }, [still]);

  return (
    <div className={`${flex.variable} ${bo.root} ${s.root} ${s.home}`}>
      <Head href="/" toggle start build />
      <main>
        <section
          ref={stageRef}
          id="bo-top"
          className={s.stage}
          data-part={part}
          data-live={live || undefined}
        >
          {/* The box, and what it opens onto. */}
          <div ref={openRef} className={s.open}>
            <h1 className={bo.srOnly}>
              {site.name}: groups out of someone else's app and onto atproto, the open network.
            </h1>
            <div ref={crateRef} className={s.crate}>
              <Box />
            </div>
            <div className={s.says}>
              <div className={`${s.say} ${s.before}`} aria-hidden={live && part !== 0}>
                <h2 className={s.title}>{OPENING[0].title}</h2>
                <p className={s.sub}>{OPENING[0].body}</p>
              </div>
              {/* Inert while it's hidden, so its link can't be reached
                  before it shows. */}
              <div
                className={`${s.say} ${s.after}`}
                aria-hidden={live && part === 0}
                inert={live && part === 0}
              >
                <h2 className={s.title}>{OPENING[1].title}</h2>
                <p className={s.sub}>
                  {OPENING[1].body}
                  <a className={s.network} {...out(OPENING[1].link.href)}>
                    {OPENING[1].link.text}
                  </a>
                  {OPENING[1].after}
                </p>
              </div>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            className={s.clouds}
            role="img"
            aria-label={`The groups in the picture. ${FIGURES[part]}`}
          />

          <div ref={deckRef} className={s.deck}>
            <a href={`#${GET_STARTED.id}`} className={`${s.btn} ${s.wide} ${s.lead}`}>
              {GET_STARTED.label}
            </a>
            <Control
              mode={burst ? "replay" : mode === "pause" ? "play" : "pause"}
              live={live}
              onClick={control}
            />
            <Onward to="lo-every" />
          </div>

          {/* Announces the part's title once the opening isn't playing: paused, burst, or with
              reduced motion. */}
          <p className={bo.srOnly} aria-live="polite">
            {playing ? "" : SAYS[part]}
          </p>
        </section>

        <Below lexicons={lexicons} />
      </main>
      <Later>{foot}</Later>
    </div>
  );
}

// The parts after the opening, in page order. Each is a Suspense boundary, so React hydrates the
// opening first and the server-rendered parts after it; on a phone the clouds start most of a
// second sooner. A click or tap on a part still hydrates it at once. Below and Later are memo so
// the opening's state changes don't reach the boundaries, which would force them to hydrate.
const Below = memo(function Below({ lexicons }: { lexicons?: DraftNames[] }) {
  return (
    <>
      <Suspense>
        <EveryApp id="lo-every" {...EVERY}>
          <Onward to="lo-last" className={s.corner} />
        </EveryApp>
      </Suspense>
      <Suspense>
        <Lasting next="lo-itself" />
      </Suspense>
      <Suspense>
        <Itself next="lo-surf" />
      </Suspense>
      <Suspense>
        <Surf next="lo-bring" />
      </Suspense>
      <Suspense>
        <Bring next="lo-ways" />
      </Suspense>
      <Suspense>
        <Ways next={HAS_PROJECTS ? "lo-built" : "foot"} lexicons={lexicons} />
      </Suspense>
      <Suspense>
        <Built />
      </Suspense>
    </>
  );
});

// The foot, passed in by page.tsx, in a boundary of its own for the same reason.
const Later = memo(function Later({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
});

// The opening's control: Pause, Play or Replay, an icon named by aria-label and title (START in
// copy.ts). It's in the server HTML so the row doesn't shift when the script loads; CSS hides it
// with reduced motion or without scripts (.control in liftoff.module.css). Until `live` it
// holds both icons, and CSS shows Replay once the box has been seen (seen.ts), else Pause.
function Control({
  mode,
  live,
  onClick,
}: {
  mode: "pause" | "play" | "replay";
  live: boolean;
  onClick: () => void;
}) {
  const name = START[mode];
  return (
    <button
      type="button"
      className={`${s.btn} ${s.control}`}
      onClick={onClick}
      aria-label={name}
      title={name}
    >
      {live ? (
        <Sign kind={mode} />
      ) : (
        <>
          <Sign kind="pause" className={s.signShut} />
          <Sign kind="replay" className={s.signSeen} />
        </>
      )}
    </button>
  );
}

function Sign({ kind, className }: { kind: "play" | "pause" | "replay"; className?: string }) {
  if (kind === "pause") {
    return (
      <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    );
  }
  if (kind === "play") {
    return (
      <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M4.5 2.8v10.4L13 8Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
