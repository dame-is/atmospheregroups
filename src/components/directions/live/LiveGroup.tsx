"use client";

// Direction 5, "Live group": you're inside a working group. The page opens
// with the group locked inside FriendCorp; take it outside and one app fills
// the screen at a time, each its own world from its own maker, while the
// group's badge (its own account) stays put at the top with the app switcher
// under it and one guide line saying what to try next (on a phone those two
// sit low, within thumb reach). The group's avatar travels with it: each app
// shows it in its own place, and on a switch it flies from one to the next.
// Sketch copy, a draft for Dame to rewrite.
// Every group, person, app and host here is made up.

import { type TouchEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Albedo } from "./Albedo";
import { BookClubPicture } from "./avatar";
import av from "./avatar.module.css";
import { Badge, captureBadge, Guide, Switcher } from "./chrome";
import c from "./chrome.module.css";
import { Daybreak } from "./Daybreak";
import { Dogear } from "./Dogear";
import { FriendCorp, type WallPhase } from "./FriendCorp";
import { avatarIn, fly, liveSpot, midAirSpot, type Spot, settledSpot } from "./flight";
import { fontVars } from "./fonts";
import { CueProvider, type Seen, stepFor } from "./guide";
import s from "./live.module.css";
import { Murmur } from "./Murmur";
import { Outside } from "./Outside";
import { Porch } from "./Porch";
import { LiveProvider, useLive, WORLD, WORLDS, type WorldId } from "./store";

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
  const [view, setView] = useState<View>({ cur: "porch", prev: null, dir: 1, n: 0 });
  const [wall, setWall] = useState<WallPhase | null>("shown");
  const [reveal, setReveal] = useState(0);
  const [said, setSaid] = useState("");
  const [seen, setSeen] = useState<Seen>({ chat: false, list: false, open: false });
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);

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

  const go = useCallback(
    (to: WorldId) => {
      if (!calm() && view.cur !== to) takeoff.current = whereNow();
      setView((v) => {
        if (v.cur === to) return v;
        const dir = WORLDS.indexOf(to) > WORLDS.indexOf(v.cur) ? 1 : -1;
        return { cur: to, prev: calm() ? null : v.cur, dir, n: v.n + 1 };
      });
      setSaid(`Now showing ${WORLD[to].name}, ${WORLD[to].kind}.`);
    },
    [view.cur, whereNow],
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
    // The group's own site waits for its avatar, which comes down from the
    // badge once the walls are gone.
    if (!calm()) {
      intro.current = true;
      if (root.current) root.current.dataset.flying = "";
    }
    setWall(calm() ? null : "breaking");
    setReveal((r) => r + 1);
    setSaid("The walls are down. No Boys Book Club has its own account now.");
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
        chat: was.chat || view.cur === "murmur",
        list: was.list || (view.cur === "daybreak" && invited),
        open: was.open || (view.cur === "open" && moved),
      };
      return now.chat === was.chat && now.list === was.list && now.open === was.open ? was : now;
    });
  }, [walled, view.cur, invited, moved]);
  const step = stepFor(state, view.cur, seen);

  // The worlds keep their content clear of the unit at the top, however many
  // lines the guide takes.
  const measure = useCallback((el: HTMLDivElement | null) => {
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
      <div ref={root} className={`${s.root} ${fontVars}`}>
        <h1 className={s.sr}>Open Social: one group, open in every app</h1>
        <div className={s.stage} inert={walled} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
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
                {id === "porch" && <Porch />}
                {id === "murmur" && <Murmur />}
                {id === "daybreak" && <Daybreak />}
                {id === "albedo" && <Albedo />}
                {id === "dogear" && <Dogear />}
                {id === "open" && <Outside onInside={inside} />}
              </section>
            );
          })}
        </div>
        {wall && <FriendCorp phase={wall} onOutside={outside} />}
        {!walled && (
          <div ref={measure} className={c.unit}>
            <Badge mode="open" />
            <div ref={measureDock} className={c.dock}>
              <Switcher current={view.cur} onGo={go} />
              <Guide step={step} />
            </div>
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
