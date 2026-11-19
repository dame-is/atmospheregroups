"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import bo from "../breakout/breakout.module.css";
import { Ending } from "../breakout/Ending";
import { Grid, Head } from "../breakout/Frame";
import { flex } from "../breakout/fonts";
import { prefersReducedMotion } from "../breakout/useScene";
import { CHAPTERS } from "../orbit/data";
import { Box } from "./Box";
import { Built } from "./Built";
import { Clouds, type Ground, setNight } from "./clouds";
import { Every } from "./Every";
import s from "./liftoff.module.css";
import { type Drive, OpeningSwitch } from "./OpeningSwitch";
import { Lasting, Move, makeWriter, Surf, Ways } from "./Parts";
import { BURST_TIMES, Pressure } from "./pressure";
import { hasSeen, markSeen } from "./seen";

// Liftoff: Breakout and Orbit as one page. From Breakout it takes the poster:
// the box that gives onto sky and field, one big statement to a screen, the
// grid, the type that moves along its width and weight, and the two doors.
// From Orbit it takes its opening, which plays on its own, and who is in the
// picture: Orbit's groups, acting out each statement. Each is a cloud
// (clouds.ts).
//
// The opening is one screen in two parts. First the groups are shut in
// FriendCorp's box (Box.tsx), its app drawn as a window, which FriendCorp
// makes worse while they're in it, until the pressure bursts it
// (pressure.ts). Then the sky and the field
// open out from the horizon and the groups rise out of where the box was, as
// clouds. That plays on its own, once, and stays on the sky. Below it the
// page scrolls like any other: the parts after the opening are sections in
// its ordinary flow, a screen each, and each plays once as it comes into
// view (Parts.tsx).
//
// The first time someone comes to the page it opens on the box. Once they've
// seen it burst, every visit after that opens on the sky, with the box
// already gone and the clouds rising (seen.ts). That's off for now, while the
// site is being worked on, so every visit opens on the box.
//
// For now the opening can also be scrolled through instead, to try how that
// feels: a switch in the head (OpeningSwitch.tsx) picks Autoplay or Scroll.
// Scrolled, the stage stays stuck to the top of the screen while the page
// scrolls through a run below it, and how far down the run it has got is how
// far the opening has got: the squeeze, the burst and the clouds rising out
// of it all go forward and back with the scroll. Only the boiling in the box
// and the clouds' drift keep their own time. Pause goes, and Next and Rewind
// scroll to the end of the run and back to its top.
//
// Pause, Next and a way down the page sit in the bottom corner. Pause stops
// the whole picture where it is: the box, the clouds and the type. Next
// bursts the box straight away. Once it has burst, Next gives way to Rewind,
// which shuts the group back in and plays the opening from the start. With
// reduced motion it doesn't play by itself and nothing moves: Next and Rewind
// step between the two still pictures.
//
// Most of its wording is borrowed. The two parts of the opening say what
// Orbit's first two chapters say, and the statements and the doors are
// Breakout's (its copy.ts). Its own are the tabs, the small print and the
// notices in FriendCorp's app, and the fifth part, where the group moves to
// another host, as in Orbit's fourth chapter (copy.ts). All of it is a draft
// for Dame to rewrite.

// The opening's two parts. `ms` is how long the first is on screen before
// the box bursts. The second stays.
const PARTS = [
  { label: "Boxed in", ms: 6500 },
  { label: "Set free", ms: 0 },
] as const;
const LAST = PARTS.length - 1;

// What each part says, for anyone who can't see it play.
const SAYS = [CHAPTERS[0].title, CHAPTERS[1].title] as const;

// Scrolled, the shares of the run the squeeze and the burst take. What's
// left at the bottom holds the clouds up in the sky before the page goes on.
// The run's length is in liftoff.module.css (.track).
const SQUEEZE = 0.58;
const BURSTS = 0.34;
// How far down the run Next scrolls to: the clouds up in the sky.
const RISEN = SQUEEZE + BURSTS;
// The opening's own key in localStorage, for the switch.
const DRIVE_KEY = "liftoff-opening";

// What the groups are doing in each part, for screen readers. A draft, like
// the rest.
const FIGURES = [
  "The groups are shut in FriendCorp's app with the word, out of sight. The app is a window, and FriendCorp keeps making it worse: an ad and bars that sell upgrades come down over the word, notices pop up over it, and more small print comes up along the bottom, faster each time. The word has less and less room, and the window swells.",
  "The window has burst. The groups have risen out of it as clouds and float in the sky, each in its own color with its name under it.",
] as const;

// Whether the opening plays or is paused, with everything in the picture
// stopped where it is. The button and the picture both go by this, so the
// button can't say one thing while the picture does another.
type Mode = "play" | "pause";

export function Liftoff({ prompt }: { prompt: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const crateRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  const [part, setPart] = useState(0);
  const [mode, setModeState] = useState<Mode>("play");
  const [reduced, setReduced] = useState(false);
  // Whether the script is running. Until it is, the words of both parts can
  // be read: without scripts the group is shown already out.
  const [live, setLive] = useState(false);
  // Whether the opening plays on its own or goes with the scroll.
  const [drive, setDriveState] = useState<Drive>("play");

  // What the loop reads every frame.
  const partRef = useRef(0);
  const storyRef = useRef(0); // ms the current part has been on screen
  const modeRef = useRef<Mode>("play");
  const driveRef = useRef<Drive>("play");
  const kick = useRef(() => {});
  // Set up with the picture: changes how the opening goes, and scrolls to
  // the top or the bottom of its run.
  const swap = useRef((_: Drive) => {});
  const toRun = useRef((_: number) => {});

  const playing = !reduced && drive === "play" && mode === "play" && part < LAST;

  // The loop reads the mode as soon as it changes, not at the next render.
  const setMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setModeState(next);
  }, []);

  // Open a part and start its clock from the beginning. Once the box has
  // burst, this browser has seen it.
  const open = useCallback((i: number) => {
    const next = Math.max(0, Math.min(LAST, i));
    partRef.current = next;
    storyRef.current = 0;
    setPart(next);
    if (next === LAST) markSeen();
    kick.current();
  }, []);

  // Pause stops everything in the picture where it is: the box, the clouds
  // and the type. Play starts it all again from there. It goes by the mode
  // the button showed when it was pressed.
  const toggle = () => setMode(mode === "pause" ? "play" : "pause");

  // Next bursts the box now, and Rewind shuts the group back in and plays the
  // opening from the start. Either plays, even from Pause. Scrolled, they
  // scroll there.
  const go = (i: number) => {
    if (driveRef.current === "scroll") {
      toRun.current(i === LAST ? RISEN : 0);
      return;
    }
    setMode("play");
    open(i);
  };

  const choose = (next: Drive) => {
    if (next !== driveRef.current) swap.current(next);
  };

  // The picture and the clock, set up once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up once; open is stable
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const opening = openRef.current;
    const crate = crateRef.current;
    const deck = deckRef.current;
    if (!track || !stage || !canvas || !opening || !crate || !deck) return;

    const isReduced = prefersReducedMotion();
    const seen = hasSeen();
    setReduced(isReduced);
    setLive(true);
    // Scrolled through, if that's what the switch was left on. Nothing goes
    // with the scroll for a reader who has asked for less motion.
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(DRIVE_KEY);
    } catch {
      // Storage can be blocked. It plays on its own.
    }
    if (stored === "scroll" && !isReduced) {
      driveRef.current = "scroll";
      setDriveState("scroll");
    }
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
    // Whether the controls are on a color: on the field, for a reader who
    // has seen the box burst before.
    let onDeck = seen ? 1 : 0;
    let ready = false;
    let gone = false;
    // Scrolled: where the run starts on the page, how long it is, and the
    // clock it sets, which follows the scroll a little behind, so a wheel's
    // steps come out smooth. `jump` puts it straight where the scroll is.
    let runTop = 0;
    let run = 0;
    let clock = 0;
    let jump = true;

    // What is behind a point at height y: the box's own paper until the sky
    // and the field, which open out from the horizon, have got there.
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
      // Where the crate is laid out, which is where the word ends up. Shut,
      // the box is lifted from there to the middle of the room between the
      // head and the words under it (.crate in liftoff.module.css).
      const box = { height: crate.offsetHeight };
      const top = crate.offsetTop;
      // The crate is as tall as the word's capitals, 0.711 of its size, and
      // shut in at its narrowest the word is 1.36 of its size wide.
      const shut = (box.height / 0.711) * 1.36;
      horizon = top + box.height;
      // Under the head.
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
      runTop = track.getBoundingClientRect().top + window.scrollY;
      run = Math.max(0, track.offsetHeight - st.height);
    };

    let inView = true;
    let half = true;
    let pageVisible = document.visibilityState === "visible";

    // Scrolled, the opening goes as far as the page has been scrolled down
    // its run, and back again.
    const scrolled = (dt: number) => {
      const shut = PARTS[0].ms;
      const burst = Math.max(BURST_TIMES.end, BURST_TIMES.release + clouds.rising * 1000);
      const p = run > 0 ? Math.min(1, Math.max(0, (window.scrollY - runTop) / run)) : 0;
      const to =
        p < SQUEEZE ? (p / SQUEEZE) * shut : shut + Math.min(1, (p - SQUEEZE) / BURSTS) * burst;
      clock = jump || !ready ? to : clock + (to - clock) * (1 - Math.exp(-dt / 70));
      if (ready) jump = false;
      pressure.scrub(clock, ready ? dt : 0);
      sky = pressure.sky;
      const tau = clock - shut;
      const now = tau > 0 ? 1 : 0;
      if (now !== partRef.current) {
        partRef.current = now;
        setPart(now);
      }

      const k = 1 - Math.exp(-dt / 90);
      onDeck += ((groundAt(deckY) === "open" ? 1 : 0) - onDeck) * k;
      write(stage, "--on", onDeck);

      clouds.step(dt / 1000, {
        scene: now,
        released: pressure.released,
        play: 0,
        story: 1,
        held: !ready,
        groundAt,
        since: Math.max(0, tau - BURST_TIMES.release) / 1000,
      });
    };

    const tick = (dt: number) => {
      if (driveRef.current === "scroll") {
        scrolled(dt);
        return;
      }
      const now = partRef.current;
      // The clocks stop for Pause, and until the typeface is in.
      const held = modeRef.current === "pause";
      const advancing = ready && !isReduced && !held && now < LAST && half && pageVisible;
      // Back at the start, the first part's time begins once the box is whole again.
      if (advancing && !(now === 0 && pressure.rewinding)) storyRef.current += dt;

      // The box: squeezed while the opening is on its first part, burst once
      // it has moved on.
      pressure.step(dt, now >= 1, held || !ready);
      sky = pressure.sky;

      // Whether the controls are on a color or on paper.
      const k = isReduced ? 1 : 1 - Math.exp(-dt / 90);
      onDeck += ((groundAt(deckY) === "open" ? 1 : 0) - onDeck) * k;
      write(stage, "--on", onDeck);

      const ms = PARTS[now].ms;
      const fill = isReduced || !ms ? 1 : Math.min(1, storyRef.current / ms);
      clouds.step(dt / 1000, {
        scene: now,
        released: pressure.released,
        play: 0,
        story: fill,
        held: held || !ready,
        groundAt,
      });

      // At the end of the first part the box bursts.
      if (advancing && ms && fill >= 1) open(now + 1);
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
    ro.observe(track);
    // It only plays while most of it is on screen, and only draws while any
    // of it is.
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

    // Switched, the opening starts again from the top of the page, the box
    // shut, either playing or waiting for the scroll.
    swap.current = (next: Drive) => {
      window.scrollTo({ top: 0, behavior: "instant" });
      try {
        if (next === "scroll") localStorage.setItem(DRIVE_KEY, next);
        else localStorage.removeItem(DRIVE_KEY);
      } catch {
        // Storage can be blocked. The switch holds for this page view.
      }
      driveRef.current = next;
      setDriveState(next);
      pressure.reset();
      clouds.settle();
      jump = true;
      if (next === "play") {
        setMode("play");
        open(0);
      } else {
        partRef.current = 0;
        storyRef.current = 0;
        setPart(0);
        start();
      }
    };
    // Next and Rewind, scrolled: to a share of the way down the run.
    toRun.current = (at: number) => {
      window.scrollTo({ top: runTop + run * at, behavior: "smooth" });
    };

    measure();
    // Seen before, it opens just after the burst, with the clouds rising.
    // Scrolled, it opens wherever the scroll is.
    if (seen && driveRef.current === "play") {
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
      swap.current = () => {};
      toRun.current = () => {};
    };
  }, []);

  return (
    <main className={`${flex.variable} ${bo.root} ${s.root}`}>
      <Grid />
      <Head
        href="/"
        toggle
        prompt={prompt}
        tools={
          live && !reduced
            ? (where) => (
                <OpeningSwitch
                  value={drive}
                  onChange={choose}
                  className={where === "head" ? s.drive : bo.switch}
                />
              )
            : undefined
        }
      />

      <div ref={trackRef} className={s.track} data-drive={drive}>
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

          <canvas
            ref={canvasRef}
            className={s.clouds}
            role="img"
            aria-label={`The groups in the picture. ${FIGURES[part]}`}
          />

          <div ref={deckRef} className={s.deck}>
            {reduced || drive === "scroll" ? null : (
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
              <button type="button" className={`${s.btn} ${s.wide}`} onClick={() => go(0)}>
                <Sign kind="replay" />
                Rewind
              </button>
            ) : (
              <button type="button" className={`${s.btn} ${s.wide}`} onClick={() => go(LAST)}>
                Next
                <Arrow to="right" />
              </button>
            )}
            <a className={s.btn} href="#lo-last" aria-label="Go to the next part of the page">
              <Arrow to="down" />
            </a>
          </div>

          {/* Says each part aloud once it's still, or in the reader's hands. */}
          <p className={bo.srOnly} aria-live="polite">
            {playing ? "" : SAYS[part]}
          </p>
        </section>
      </div>

      <Lasting />
      <Surf />
      <Move />
      <Ways prompt={prompt} />
      <Every />
      <Built />
      <Ending plays projects prompt={prompt} />
    </main>
  );
}

const ARROWS = {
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
