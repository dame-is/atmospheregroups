"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Cloud } from "@/components/cloud/Cloud";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { DEMO_APPS, DEMO_APPS_NOTE } from "@/content/demo-apps";
import type { ExampleGroup } from "@/content/groups";
import { Faces, MARKS, SCREENS, TILES } from "./apps";
import s from "./everyapp.module.css";

// EveryApp, "Same group, every app." (Below in Liftoff.tsx sets its place): made-up apps
// (apps.tsx) wipe one after another across a phone's screen while the group's row stays put. It
// cycles while half the picture is in view; with reduced motion it changes only when one is picked.

// How long each app stays up while it cycles, and how long the wipe takes, in ms. WIPE matches
// the 0.95s transitions on .layer, .move and .wipe in everyapp.module.css.
const DWELL = 3800;
const WIPE = 950;

type Step = "enter" | "in";

export function EveryApp({
  apps,
  group,
  cloud,
  id,
  children,
}: {
  /** `app`, when set, is a fixed line in the app's label in place of the current app's name. */
  apps: { title: string; lede: string; stays: string; app?: string };
  group: ExampleGroup;
  /** The group's cloud: how big it is, and which shape. */
  cloud: { members: number; seed: number };
  id?: string;
  /** The way on to the next part. */
  children?: ReactNode;
}) {
  const atRef = useRef(0);
  const pictureRef = useRef<HTMLDivElement>(null);

  const [at, setAt] = useState(0);
  // The app wiping in over the last one: `enter` sets it clipped at the right edge, `in` runs the
  // clip to the left.
  const [wipe, setWipe] = useState<{ from: number; step: Step } | null>(null);
  // The run of the bar under the app that's up, so it starts again each time.
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const reduced = useReducedMotion() === true;
  const [live, setLive] = useState(false);

  const moving = live && !reduced;

  const show = useCallback(
    (i: number) => {
      const n = DEMO_APPS.length;
      const next = ((i % n) + n) % n;
      if (next === atRef.current) return;
      const from = atRef.current;
      atRef.current = next;
      setAt(next);
      setRun((r) => r + 1);
      setWipe(reduced ? null : { from, step: "enter" });
    },
    [reduced],
  );

  useEffect(() => {
    const picture = pictureRef.current;
    if (!picture) return;
    setLive(true);
    // Cycles only while half the picture is in view and the tab is visible. IntersectionObserver
    // can batch entries; the last one is current.
    let inView = false;
    const update = () => setSeen(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inView = entry.intersectionRatio >= 0.5;
        update();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(picture);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Two frames after `enter`, so the clipped start is painted and the transition runs, the wipe
  // moves to `in`; once the transition has had time to end, the last app is dropped.
  useEffect(() => {
    if (!wipe) return;
    if (wipe.step === "enter") {
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() =>
          setWipe((w) => (w ? { from: w.from, step: "in" } : w)),
        );
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }
    const t = window.setTimeout(() => setWipe(null), WIPE + 50);
    return () => window.clearTimeout(t);
  }, [wipe]);

  const stateOf = (i: number) => {
    if (i === at) return wipe ? wipe.step : "here";
    if (wipe && i === wipe.from) return "out";
    return "off";
  };

  const app = DEMO_APPS[at];
  const tile = TILES[app.key];

  return (
    <section
      id={id}
      className={`${s.every} ${s.part}`}
      aria-labelledby="every-app"
      data-live={live || undefined}
    >
      <h2 id="every-app" className={s.h2}>
        {apps.title}
      </h2>
      <p className={s.lede}>{apps.lede}</p>

      <div
        ref={pictureRef}
        className={s.picture}
        role="img"
        aria-label={`A phone. One app after another wipes across its screen: ${DEMO_APPS.map((a) => `${a.name}, ${a.kind.toLowerCase()}`).join("; ")}. At the top of each, ${group.name}'s picture, name and ${group.detail} stay in the same place.`}
        data-moving={moving || undefined}
      >
        <div className={`${s.label} ${s.forApp}`}>
          <i className={s.lead} />
          <b>The app</b>
          {apps.app ? (
            <span>{apps.app}</span>
          ) : (
            <span key={at} className={s.appNow}>
              <span className={s.tile} style={tile ? { background: tile, padding: 4 } : undefined}>
                {MARKS[app.key]}
              </span>
              <span>
                <b>{app.name}</b>
                <small>{app.kind}</small>
              </span>
            </span>
          )}
        </div>

        <div className={s.phone}>
          <div className={s.screen}>
            {DEMO_APPS.map((a, i) => {
              const Screen = SCREENS[a.key];
              return (
                <div key={a.key} className={s.layer} data-app={a.key} data-s={stateOf(i)}>
                  <div className={s.move}>
                    <Screen people={group.people} />
                  </div>
                  <div className={s.group}>
                    <span className={s.av}>
                      <Cloud
                        members={cloud.members}
                        seed={cloud.seed}
                        on="field"
                        id={`every-app-${a.key}`}
                        className={s.avCloud}
                      />
                    </span>
                    <span className={s.groupText}>
                      <b>{group.name}</b>
                      <span>
                        <Faces people={group.people} />
                        {group.detail}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
            <i className={s.wipe} data-step={wipe?.step} />
          </div>
        </div>

        <div className={`${s.label} ${s.forGroup}`}>
          <i className={s.lead} />
          <b>The group</b>
          <span>{apps.stays}</span>
        </div>
      </div>

      <fieldset className={s.switch}>
        <legend className={s.sr}>Apps</legend>
        {DEMO_APPS.map((a, i) => {
          const up = i === at;
          return (
            <button
              key={a.key}
              type="button"
              className={s.pick}
              aria-pressed={up}
              onClick={() => show(i)}
            >
              <span className={s.track} aria-hidden="true">
                <span
                  key={up ? run : undefined}
                  className={s.fill}
                  data-run={up && moving ? (seen ? "on" : "held") : undefined}
                  style={{ animationDuration: `${DWELL}ms` }}
                  onAnimationEnd={up ? () => show(i + 1) : undefined}
                />
              </span>
              <span className={s.pickName}>{a.name}</span>
              <small>{a.short}</small>
            </button>
          );
        })}
      </fieldset>
      <p className={s.note}>{DEMO_APPS_NOTE}</p>

      {/* Announces the app only when it doesn't cycle on its own, so screen readers aren't
          interrupted every few seconds. */}
      <p className={s.sr} aria-live="polite">
        {moving ? "" : app.says}
      </p>
      {children}
    </section>
  );
}
