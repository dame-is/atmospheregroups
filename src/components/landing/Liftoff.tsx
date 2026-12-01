"use client";

import Link from "next/link";
import { memo, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { CopyPrompt } from "@/components/prompt/CopyPrompt";
import { COPY } from "@/components/prompt/words";
import { out } from "@/components/site/NewTab";
import { flex } from "@/lib/fonts";
import type { DraftNames } from "@/lib/proposal";
import { site } from "@/lib/site";
import { Box } from "./Box";
import { Bring } from "./Bring";
import { Built, SHOWN } from "./Built";
import { Clouds, type Ground, setNight } from "./clouds";
import { EVERY, OPENING, START, WAYS } from "./copy";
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

// Liftoff, the landing page. It joined two of the explorations for the
// landing page, Breakout and Orbit, which are no longer in the repo. From
// Breakout it took the poster: the box that gives onto sky and field, one big
// statement to a screen, the grid, the type that moves along its width and
// weight, and the two ways to get started. From Orbit it took its opening,
// which plays on its own, and who is in the picture: made-up groups
// (groups.ts), acting out each statement. Each is a cloud (clouds.ts).
//
// The opening is one screen in two parts. First the groups are shut in
// FriendCorp's box (Box.tsx), its app drawn as a window, which FriendCorp
// makes worse while they're in it, until the pressure bursts it
// (pressure.ts). Then the sky and the field open out from the horizon and
// the groups rise out of where the box was, as clouds. That plays on its own, once, and stays on the sky. Below
// it the page scrolls like any other: the parts after the opening are
// sections in its ordinary flow, a screen each, and each plays once as it
// comes into view (Parts.tsx). Two of them began on pages for the two ways
// in, community organizers and app makers, which were taken out of the repo
// on 2026-11-30. The first part of all is one group in one app after another
// (EveryApp.tsx), then "Sociable, durable, and portable." (Lasting in
// Parts.tsx), then
// the same groups twice, in FriendCorp's app and out under the sky, with a
// line between them to drag (Itself.tsx), then "Surf the web, together.",
// groups of every size seen through apps' windows (Surf.tsx), and just
// before Get started one person's groups coming into one app, for
// app makers (Bring.tsx). Dame put the organizers' part first on 2026-11-24,
// with "No more starting over." after it. Moving day, where the group changes
// hosts and keeps everyone, was a part here until the launch took it off
// (2026-11-24). It's still in Parts.tsx (Move), shown nowhere, kept for
// later.
//
// The first time someone comes to the page it opens on the box. Once they've
// seen it burst, every visit after that opens on the sky, with the box
// already gone and the clouds rising (seen.ts).
//
// The bottom row holds two ways in and a way down the page. The ways in are
// Read the spec and a small button that copies the agent quick start (START
// in copy.ts), there so someone who doesn't need the pitch can start straight
// away; Get started further down has the same two. Until 2026-11-25 the row
// had Next, which burst the box straight away, and after the burst Rewind,
// which shut the group back in and played the opening again, and Pause,
// which stopped the whole picture. Dame swapped Next and Rewind for the ways
// in, and then took Pause off too. So nothing goes on moving with no way to
// stop it, the clouds come to rest a few seconds after the burst (SETTLE):
// they rise, drift a little and slow to a stop, and the picture stops being
// drawn. A mouse over the picture still leans their sheets toward it, which
// is the reader's own doing. Each part after the
// opening has its own way down to the one after it (Onward.tsx), the last of
// them down to the site's foot, which page.tsx hands in as `foot`
// (src/components/site/Foot.tsx), with its way back up to the top. Until
// 2026-11-25 the page ended on Breakout's ending instead. With reduced motion
// the opening shows its second part, the group already out of the box, as it
// does for a reader who has seen the box burst, and nothing moves. Asked for
// while the page is open, by a change in the browser's setting
// (src/lib/motion.ts), it goes to the second part the same way. Motion
// allowed again leaves it at the part it was on.
//
// All its wording is in copy.ts, and all of it is a draft for Dame to
// rewrite.

// The opening's two parts. `ms` is how long the first is on screen before
// the box bursts. The second stays. The squeeze is timed for 6500 ms and
// stretched to fit (pressure.ts); Dame had it cut to under 5 s on 2026-11-25,
// so it plays out before the five seconds after which motion that starts by
// itself should have a way to stop it.
const PARTS = [
  { label: "Boxed in", ms: 4800 },
  { label: "Set free", ms: 0 },
] as const;
const LAST = PARTS.length - 1;

// What each part says, for anyone who can't see it play.
const SAYS = [OPENING[0].title, OPENING[1].title] as const;

// What the groups are doing in each part, for screen readers. A draft, like
// the rest.
const FIGURES = [
  "The groups are shut in FriendCorp's app with the word, out of sight. The app is a window, and FriendCorp keeps making it worse: an ad and bars that sell upgrades come down over the word, notices pop up over it, and more small print comes up along the bottom, faster each time. The word has less and less room, and the window swells.",
  "The window has burst. The groups have risen out of it as clouds and float in the sky, each in its own color with its name under it. Further off, smaller and paler, other groups float among them.",
] as const;

// After the burst the clouds rise, drift a little and come to rest, in
// seconds: they keep their full pace until `from`, slow to a stop by `to`,
// and the picture stops being drawn at `done`. A mouse moving over the
// picture keeps it drawn for `stir` after it stops.
const SETTLE = { from: 2, to: 4.5, done: 5.5, stir: 1.5 } as const;

export function Liftoff({
  prompt,
  foot,
  lexicons,
}: {
  prompt: string;
  foot?: ReactNode;
  /** The spec's lexicons for Get started, read where the page is built. */
  lexicons?: DraftNames[];
}) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const crateRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  const [part, setPart] = useState(0);
  // Null until the page knows (useReducedMotion.ts).
  const still = useReducedMotion();
  const reduced = still === true;
  // Whether the script is running. Until it is, the words of both parts can
  // be read: without scripts the group is shown already out.
  const [live, setLive] = useState(false);

  // What the loop reads every frame.
  const partRef = useRef(0);
  const storyRef = useRef(0); // ms the current part has been on screen
  const kick = useRef(() => {});

  const playing = !reduced && part < LAST;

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

  // The picture and the clock, set up once, and again if the reader asks for
  // more motion or less.
  // biome-ignore lint/correctness/useExhaustiveDependencies: set up by the motion; open is stable
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const opening = openRef.current;
    const crate = crateRef.current;
    const deck = deckRef.current;
    if (still === null || !stage || !canvas || !opening || !crate || !deck) return;

    const isReduced = still;
    // Still, or set up again with the box already burst, it opens burst.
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
    // Whether the controls are on a color: on the field, for a reader who
    // has seen the box burst before.
    let onDeck = seen ? 1 : 0;
    let ready = false;
    let gone = false;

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
    };

    let inView = true;
    let after = 0; // s since the box burst
    let stirred = 0; // ms since a mouse last moved over the picture
    let half = true;
    let pageVisible = document.visibilityState === "visible";

    const tick = (dt: number) => {
      const now = partRef.current;
      // The clocks wait for the typeface.
      const advancing = ready && !isReduced && now < LAST && half && pageVisible;
      // Back at the start, the first part's time begins once the box is whole again.
      if (advancing && !(now === 0 && pressure.rewinding)) storyRef.current += dt;

      // The box: squeezed while the opening is on its first part, burst once
      // it has moved on.
      pressure.step(dt, now >= 1, !ready);
      sky = pressure.sky;

      // Whether the controls are on a color or on paper.
      const k = isReduced ? 1 : 1 - Math.exp(-dt / 90);
      onDeck += ((groundAt(deckY) === "open" ? 1 : 0) - onDeck) * k;
      write(stage, "--on", onDeck);

      const ms = PARTS[now].ms;
      const fill = isReduced || !ms ? 1 : Math.min(1, storyRef.current / ms);
      // Out of the box, the clouds slow to a stop.
      if (ready && pressure.released) after += dt / 1000;
      const slow = Math.min(1, Math.max(0, (after - SETTLE.from) / (SETTLE.to - SETTLE.from)));
      clouds.step(dt / 1000, {
        scene: now,
        released: pressure.released,
        play: 0,
        story: fill,
        held: !ready,
        pace: 1 - slow * slow * (3 - 2 * slow),
        groundAt,
      });

      // At the end of the first part the box bursts.
      if (advancing && ms && fill >= 1) open(now + 1);
    };

    // One loop drives everything. With reduced motion it draws a frame when
    // something changes, and otherwise rests.
    // Come to rest, it draws only while a mouse moves over it, or something
    // else changes.
    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      tick(dt);
      stirred += dt;
      const resting = after >= SETTLE.done && stirred >= SETTLE.stir * 1000;
      if (!isReduced && !resting && inView && pageVisible && !gone) {
        raf = requestAnimationFrame(frame);
      } else last = 0;
    };
    const start = () => {
      if (!raf && !gone && inView && pageVisible) raf = requestAnimationFrame(frame);
    };
    kick.current = start;

    // It tells of the size the stage starts at too, just after it has been
    // measured at that size, so it's measured again only at a new one.
    const ro = new ResizeObserver(() => {
      const st = stage.getBoundingClientRect();
      if (st.width !== W || st.height !== H) measure();
      start();
    });
    ro.observe(stage);
    // It only plays while most of it is on screen, and only draws while any
    // of it is. Given more than one change at a time, the last is the latest.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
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
    // Most often the typeface is in already, as on a visit after the first,
    // and was when the picture was measured, so there's nothing to measure
    // again.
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
      // Come late, the typeface throws out what was measured without it,
      // such as how wide the word is at rest.
      if (ready) measure();
      else begin();
    });

    // Where a mouse is over the picture: the clouds' sheets lean a little
    // toward it. A finger isn't over the picture until it taps, so not there.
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

    // Day or night. The page's colors follow the theme by themselves; the
    // clouds are drawn, so they're told. --night is set on the root element
    // (globals.css) by the switch.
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
      <Head href="/" toggle start prompt={prompt} />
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
                  {OPENING[1].body}{" "}
                  <a className={s.network} {...out(OPENING[1].link.href)}>
                    {OPENING[1].link.text}
                  </a>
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
            <Link href={WAYS.spec.href} className={`${s.btn} ${s.wide} ${s.lead}`}>
              {START.spec}
            </Link>
            <CopyPrompt
              text={prompt}
              className={`${s.btn} ${s.wide} ${s.copy}`}
              label={COPY}
              keepSize
              copied={
                <>
                  <Icon name="check" size={16} />
                  Copied
                </>
              }
              failed="Couldn't copy"
            >
              <Icon name="copy" size={16} />
              <span className={s.long}>{START.prompt}</span>
              <span className={s.short}>{START.promptShort}</span>
            </CopyPrompt>
            <Onward to="lo-every" />
          </div>

          {/* Says each part aloud once it's still, or in the reader's hands. */}
          <p className={bo.srOnly} aria-live="polite">
            {playing ? "" : SAYS[part]}
          </p>
        </section>

        <Below prompt={prompt} lexicons={lexicons} />
      </main>
      <Later>{foot}</Later>
    </div>
  );
}

// The parts after the opening, each a Suspense boundary, so that coming to
// the page React gets the opening going first and the parts after it, which
// are further down, once it has: it leaves a boundary the server has already
// drawn for later. On a phone that's most of a second sooner for the clouds.
// The parts are drawn from the start all the same, and a tap or a click on
// one gets it going straight away.
//
// Both are memo so the opening's own changes, as its script takes over and
// as the box bursts, don't reach the boundaries: React would get a boundary
// going there and then to take a change.
const Below = memo(function Below({
  prompt,
  lexicons,
}: {
  prompt: string;
  lexicons?: DraftNames[];
}) {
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
        <Ways prompt={prompt} next={SHOWN.length ? "lo-built" : "foot"} lexicons={lexicons} />
      </Suspense>
      <Suspense>
        <Built />
      </Suspense>
    </>
  );
});

// The foot, which page.tsx hands in, the same way.
const Later = memo(function Later({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
});
