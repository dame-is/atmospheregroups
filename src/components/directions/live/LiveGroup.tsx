"use client";

// Direction 5, "Flight": a working group you can use. The page opens with
// the group locked inside FriendCorp; set it free and one app fills
// the screen at a time, each its own world from its own maker, while the
// group's badge (its own account) stays put at the top with the app switcher
// under it and one guide line (on a phone those two sit low, within thumb
// reach). The group's avatar travels with it: each app shows it in its own
// place, and on a switch it flies from one to the next.
//
// It plays on its own, the way Orbit does: each app stays up for a few
// seconds, a line under it in the switcher fills, and the group flies on to
// the next, stopping outside on the hill. Touching anything (the app, an
// arrow, the switcher, a key) stops the tour where it is, so an app is never
// pulled away from someone using it; the button by the guide line plays it
// again. With reduced motion it doesn't play by itself. An arrow on either
// side of the screen goes to the app before and the app after. The apps look
// like real ones, so most of what's in them is only there for show: click
// something that does nothing and the things that do light up for a moment.
// Sketch copy, a draft for Dame to rewrite.
// Every group, person, app and host here is made up.

import {
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import { Albedo } from "./Albedo";
import { BookClubPicture } from "./avatar";
import av from "./avatar.module.css";
import { Badge, captureBadge, Guide, Pager } from "./chrome";
import c from "./chrome.module.css";
import { Daybreak } from "./Daybreak";
import { Dogear } from "./Dogear";
import { FriendCorp, type WallPhase } from "./FriendCorp";
import { avatarIn, fly, liveSpot, midAirSpot, type Spot, settledSpot } from "./flight";
import { fontVars } from "./fonts";
import { CueProvider, captionFor, type Seen, stepFor } from "./guide";
import s from "./live.module.css";
import { Matinee } from "./Matinee";
import { Murmur } from "./Murmur";
import { Outside } from "./Outside";
import { type AppId, GROUP, LiveProvider, useLive, WORLD, WORLDS, type WorldId } from "./store";

// How long each app stays up while the tour plays, in ms. The first shares
// its time with the news that the group has its own account.
const DWELL: Record<AppId, number> = {
  dogear: 9500,
  murmur: 7500,
  daybreak: 7500,
  matinee: 7000,
  albedo: 7000,
};
// Playing again leaves at least this long on the app that's up.
const RESUME_MS = 3000;
// How long the things that work stay lit after a click on something that
// doesn't.
const SPOT_MS = 1200;

// What in an app does something: its buttons, links and fields, and the
// arrows on to the next app.
const LIVE =
  "[data-layer][data-current] :is(button:not(:disabled), a[href], input), [data-arrow]:not(:disabled)";

interface Spots {
  key: number;
  boxes: { left: number; top: number; width: number; height: number; radius: string }[];
}

export function LiveGroup() {
  return (
    <LiveProvider>
      <Stage />
    </LiveProvider>
  );
}

// The avatar in the group's badge, and the app on screen.
function badgeAvatar() {
  return avatarIn(document.querySelector("[data-badge-avatar]"));
}

function currentLayer() {
  return document.querySelector<HTMLElement>("[data-layer][data-current]");
}

function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface View {
  cur: WorldId;
  prev: WorldId | null;
  dir: 1 | -1;
  n: number;
}

function Stage() {
  const { state, dispatch } = useLive();
  const [view, setView] = useState<View>({ cur: WORLDS[0], prev: null, dir: 1, n: 0 });
  const [wall, setWall] = useState<WallPhase | null>("shown");
  const [reveal, setReveal] = useState(0);
  const [said, setSaid] = useState("");
  const [seen, setSeen] = useState<Seen>({ list: false, open: false });
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [spots, setSpots] = useState<Spots | null>(null);
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const unit = useRef<HTMLDivElement | null>(null);
  const dock = useRef<HTMLDivElement | null>(null);
  // How long the app on screen has played, in ms.
  const clock = useRef(0);

  /* The avatar's flight between apps ---------------------------------------- */

  const flight = useRef<HTMLDivElement>(null);
  const takeoff = useRef<Spot | null>(null);
  const trip = useRef<{ id: number; anim: Animation | null }>({ id: 0, anim: null });
  const intro = useRef(false);

  // Where the avatar is now: in the air, in the current app, or, if the app
  // doesn't show it, in the group's badge.
  const whereNow = useCallback((): Spot | null => {
    const f = flight.current;
    if (f && trip.current.anim) return midAirSpot(f);
    const el = avatarIn(currentLayer()) ?? badgeAvatar();
    return el ? liveSpot(el) : null;
  }, []);

  const land = useCallback((id: number) => {
    if (id !== trip.current.id) return;
    trip.current.anim?.cancel();
    trip.current.anim = null;
    delete root.current?.dataset.flying;
    delete flight.current?.dataset.on;
  }, []);

  const launch = useCallback(
    (from: Spot | null, to: Spot | null) => {
      const f = flight.current;
      const id = ++trip.current.id;
      trip.current.anim?.cancel();
      trip.current.anim = null;
      if (!f || !from || !to || calm()) {
        land(id);
        return;
      }
      if (root.current) root.current.dataset.flying = "";
      f.dataset.on = "";
      const anim = fly(f, from, to);
      trip.current.anim = anim;
      anim.onfinish = () => land(id);
    },
    [land],
  );

  // The line under the current app in the switcher, from 0 to 1.
  const setFill = useCallback((fill: number) => {
    unit.current?.style.setProperty("--tour", fill.toFixed(4));
  }, []);

  // Switch apps. When the visitor does it, the tour stops where they land;
  // when the tour does it, it carries on and says nothing aloud.
  const go = useCallback(
    (to: WorldId, by: "visitor" | "tour" = "visitor") => {
      if (by === "visitor") setPaused(true);
      if (view.cur !== to) {
        if (!calm()) takeoff.current = whereNow();
        clock.current = 0;
        setFill(0);
      }
      setView((v) => {
        if (v.cur === to) return v;
        const dir = WORLDS.indexOf(to) > WORLDS.indexOf(v.cur) ? 1 : -1;
        return { cur: to, prev: calm() ? null : v.cur, dir, n: v.n + 1 };
      });
      if (by === "visitor") setSaid(`Now showing ${WORLD[to].name}, ${WORLD[to].kind}.`);
    },
    [view.cur, whereNow, setFill],
  );

  // Once the next app is on the page (but before it's painted), send the
  // avatar to where that app shows it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per switch
  useLayoutEffect(() => {
    const from = takeoff.current;
    takeoff.current = null;
    if (!from || !view.prev) return;
    const layer = currentLayer();
    const el = avatarIn(layer);
    const badge = badgeAvatar();
    launch(from, el && layer ? settledSpot(el, layer) : badge ? liveSpot(badge) : null);
  }, [view.n]);

  // The outgoing world stays on screen for the length of the transition.
  useEffect(() => {
    if (!view.prev) return;
    const t = window.setTimeout(() => setView((v) => ({ ...v, prev: null })), 1000);
    return () => window.clearTimeout(t);
  }, [view.prev]);

  const outside = () => {
    captureBadge();
    dispatch({ type: "outside" });
    // The first app waits for the group's avatar, which comes down from the
    // badge once the walls are gone.
    if (!calm()) {
      intro.current = true;
      if (root.current) root.current.dataset.flying = "";
    }
    setWall(calm() ? null : "breaking");
    setReveal((r) => r + 1);
    setSaid(`The walls are down. ${GROUP.name} has its own account now.`);
  };

  const inside = () => {
    land(trip.current.id);
    captureBadge();
    dispatch({ type: "inside" });
    setWall(calm() ? "shown" : "closing");
    setSaid("Back inside FriendCorp, to compare.");
  };

  // The walls are down: the avatar comes down from the badge into the app.
  useLayoutEffect(() => {
    if (wall !== null || !intro.current) return;
    intro.current = false;
    const badge = badgeAvatar();
    const layer = currentLayer();
    const el = avatarIn(layer);
    launch(badge ? liveSpot(badge) : null, el && layer ? settledSpot(el, layer) : null);
  }, [wall, launch]);

  useEffect(() => {
    if (wall === "breaking") {
      const t = window.setTimeout(() => {
        setWall(null);
        document.querySelector<HTMLElement>("[data-current]")?.focus({ preventScroll: true });
      }, 1400);
      return () => window.clearTimeout(t);
    }
    if (wall === "closing") {
      const t = window.setTimeout(() => setWall("shown"), 720);
      return () => window.clearTimeout(t);
    }
  }, [wall]);

  // The guide moves on when the visitor has looked at what it asked for.
  const walled = state.walled;
  const invited = state.people.some((p) => p.fresh);
  const moved = state.moves > 0;
  useEffect(() => {
    if (walled) return;
    setSeen((was) => {
      const now = {
        list: was.list || (view.cur === "daybreak" && invited),
        open: was.open || (view.cur === "open" && moved),
      };
      return now.list === was.list && now.open === was.open ? was : now;
    });
  }, [walled, view.cur, invited, moved]);

  /* The tour ------------------------------------------------------------------ */

  // With reduced motion nothing moves by itself.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // There are apps left to show, so the tour's clock and its button are up.
  const touring = !reduced && view.cur !== "open";
  // It's the tour's turn, so the guide says what's on screen.
  const auto = touring && !paused;
  // The clock runs once the walls are down.
  const playing = auto && !walled && wall === null;

  useEffect(() => {
    const cur = view.cur;
    if (!playing || cur === "open") return;
    const ms = DWELL[cur];
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // A hidden tab stops the frames, and the gap isn't counted.
      clock.current += Math.min(100, now - last);
      last = now;
      setFill(Math.min(1, clock.current / ms));
      if (clock.current >= ms) {
        go(WORLDS[WORLDS.indexOf(cur) + 1], "tour");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, view.cur, go, setFill]);

  // Pause and play; once the tour has ended outside, play it from the top.
  const toggle = () => {
    if (view.cur === "open") {
      setPaused(false);
      go(WORLDS[0], "tour");
      return;
    }
    if (paused) clock.current = Math.min(clock.current, DWELL[view.cur] - RESUME_MS);
    setPaused(!paused);
  };

  // Touch anything and the tour stops: the app is yours until you play it
  // again. The button that plays and pauses is the one thing that doesn't.
  const onTourToggle = (t: EventTarget | null) =>
    t instanceof Element && t.closest("[data-tour-toggle]") !== null;
  const onPointerDown = (e: PointerEvent) => {
    if (!walled && !onTourToggle(e.target)) setPaused(true);
  };
  // The wheel counts when it scrolls the app, not when there's nothing to
  // scroll.
  const onWheel = (e: WheelEvent) => {
    for (let n = e.target as HTMLElement | null; n && n !== e.currentTarget; n = n.parentElement) {
      if (
        n.scrollHeight > n.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(n).overflowY)
      ) {
        setPaused(true);
        return;
      }
    }
  };
  useEffect(() => {
    if (walled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      if (e.target instanceof Element && e.target.closest("[data-tour-toggle]")) return;
      setPaused(true);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [walled]);

  const step = auto ? captionFor(state, view.cur) : stepFor(state, view.cur, seen);

  /* What works here ----------------------------------------------------------- */

  // The apps look real, so a visitor can't tell what's live from what's
  // drawn. A click on something that does nothing lights up what does.
  const onStageClick = (e: MouseEvent) => {
    const t = e.target as Element;
    if (t.closest("button, a, input, textarea, select, label, [role='dialog']")) return;
    // On a phone the app scrolls out of sight under the badge above and the
    // dock below, and what's under them isn't lit.
    const low = dock.current?.getBoundingClientRect();
    const docked = low !== undefined && low.height > 0;
    const from = docked ? (unit.current?.getBoundingClientRect().bottom ?? 0) : 0;
    const to = docked ? low.top : window.innerHeight;
    const boxes = Array.from(root.current?.querySelectorAll<HTMLElement>(LIVE) ?? [])
      .map((el) => ({
        r: el.getBoundingClientRect(),
        radius: getComputedStyle(el).borderRadius,
        app: !el.hasAttribute("data-arrow"),
      }))
      .filter(({ r, app }) => {
        const mid = r.top + r.height / 2;
        return r.width > 0 && (app ? mid > from && mid < to : true);
      })
      .map(({ r, radius }) => ({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        radius,
      }));
    if (boxes.length) setSpots((was) => ({ key: (was?.key ?? 0) + 1, boxes }));
  };
  useEffect(() => {
    if (!spots) return;
    const t = window.setTimeout(() => setSpots(null), SPOT_MS);
    return () => window.clearTimeout(t);
  }, [spots]);

  // The worlds keep their content clear of the unit at the top, however many
  // lines the guide takes.
  const measure = useCallback((el: HTMLDivElement | null) => {
    unit.current = el;
    if (!el) return;
    const set = () =>
      root.current?.style.setProperty("--chrome", `${el.offsetTop + el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On a phone the switcher and the guide sit low, and the worlds keep their
  // content clear of them too.
  const measureDock = useCallback((el: HTMLDivElement | null) => {
    dock.current = el;
    if (!el) return;
    const set = () => root.current?.style.setProperty("--dock", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Arrow keys and number keys switch apps, unless you're typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (walled || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable], [role='dialog']")) return;
      const i = WORLDS.indexOf(view.cur);
      let to: WorldId | undefined;
      if (e.key === "ArrowRight") to = WORLDS[i + 1];
      else if (e.key === "ArrowLeft") to = WORLDS[i - 1];
      else if (/^[1-6]$/.test(e.key)) to = WORLDS[Number(e.key) - 1];
      if (!to) return;
      e.preventDefault();
      go(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [walled, view.cur, go]);

  // Swipe sideways on a phone.
  const onTouchStart = (e: TouchEvent) => {
    const p = e.touches[0];
    const t = e.target as HTMLElement;
    touch.current = t.closest("[data-noswipe], input")
      ? null
      : { x: p.clientX, y: p.clientY, t: Date.now() };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from || walled) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - from.x;
    const dy = p.clientY - from.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - from.t > 900) return;
    const to = WORLDS[WORLDS.indexOf(view.cur) + (dx < 0 ? 1 : -1)];
    if (to) go(to);
  };

  const shown = WORLDS.filter((w) => w === view.cur || w === view.prev);

  return (
    <CueProvider value={step?.cue ?? null}>
      <div ref={root} className={`${s.root} ${fontVars}`} onPointerDownCapture={onPointerDown}>
        <h1 className={s.sr}>Atmospheric Groups: one group, open in every app</h1>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: the click and the wheel are only listened for, to pause the tour and to show what works */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: every live control in the stage is already a button, a link or a field */}
        <div
          className={s.stage}
          inert={walled}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onWheel={onWheel}
          onClick={onStageClick}
        >
          {shown.map((id) => {
            const phase = id === view.prev ? "out" : view.prev ? "in" : "still";
            return (
              <section
                key={`${id}-${reveal}`}
                className={s.layer}
                data-layer=""
                data-phase={phase}
                data-dir={view.dir}
                data-current={phase === "out" ? undefined : ""}
                aria-label={`${WORLD[id].name}, ${WORLD[id].kind}`}
                aria-hidden={phase === "out" || undefined}
                inert={phase === "out"}
                tabIndex={-1}
              >
                {id === "dogear" && <Dogear />}
                {id === "murmur" && <Murmur />}
                {id === "daybreak" && <Daybreak />}
                {id === "matinee" && <Matinee />}
                {id === "albedo" && <Albedo />}
                {id === "open" && <Outside onInside={inside} />}
              </section>
            );
          })}
        </div>
        {wall && <FriendCorp phase={wall} onOutside={outside} />}
        {!walled && (
          <div
            ref={measure}
            className={c.unit}
            data-paused={paused || undefined}
            data-arriving={wall === "breaking" || undefined}
          >
            <Badge mode="open" />
            <div ref={measureDock} className={c.dock}>
              <Pager current={view.cur} onGo={go} touring={touring} />
              <Guide
                step={step}
                tour={
                  reduced
                    ? null
                    : {
                        state: touring ? (paused ? "paused" : "playing") : "ended",
                        onToggle: toggle,
                      }
                }
              />
            </div>
          </div>
        )}
        {spots && (
          <div key={spots.key} className={s.spots} aria-hidden="true">
            {spots.boxes.map((b, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list, drawn once and thrown away
                key={i}
                className={s.spot}
                style={{
                  left: b.left,
                  top: b.top,
                  width: b.width,
                  height: b.height,
                  borderRadius: b.radius,
                }}
              />
            ))}
          </div>
        )}
        <div ref={flight} className={av.flight} aria-hidden="true">
          <BookClubPicture />
        </div>
        <p className={s.sr} aria-live="polite">
          {said}
        </p>
      </div>
    </CueProvider>
  );
}
