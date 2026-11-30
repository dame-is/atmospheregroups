"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Cloud } from "@/components/cloud/Cloud";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { DEMO_APPS, DEMO_APPS_NOTE } from "@/content/demo-apps";
import type { ExampleGroup } from "@/content/groups";
import { Faces, MARKS, SCREENS, TILES } from "./apps";
import s from "./everyapp.module.css";

// "Same group, every app.", the landing page's part after "Surf the web,
// together.": a phone, with one made-up app after another wiping across its screen
// behind a line of the signal mustard (apps.tsx draws them). Each app has its
// own name, mark, colors and way of laying things out. The group's row, its
// picture, name and regulars, is drawn in the same place in every one, so as
// the line passes it changes color and doesn't move. The rest of the app
// slides a little as the next one comes over it.
//
// Beside the phone, on a wide screen, one label points at the group's row,
// which stays, and one at the app, and says which app it is. Given a line for
// the app (`apps.app`, as the landing page is), that label says the line
// instead and holds still. On a phone both are at its left, and only the
// top of the phone shows, so the part is about a screen tall. Under 350px
// across they go under it.
//
// It plays on its own while most of it is on screen, an app every few
// seconds, round and round, with a bar under each app's name that fills as it
// plays. Picking an app puts it up and it goes on from there. With reduced
// motion it doesn't play by itself and nothing slides, from the moment it's
// asked for (src/lib/motion.ts). Without scripts the first app stands alone.
//
// It's a screen at least, on paper, with the words and the row of apps at the
// left on a wide screen and the phone sized to fit the screen's height
// (everyapp.module.css). It began on the community organizers' page, which
// was taken out of the repo on 2026-11-30, where it stood on the field; the
// rules for that are still in everyapp.module.css, and `.part` is the
// landing page's. The landing page puts its way on to the next part in it
// (`children`).
//
// The apps and everything in them are made up (src/content/demo-apps.ts), and
// a line under the row of apps says so, small. The words here are a draft
// for Dame to rewrite.

// How long each app stays up while it plays, and how long the wipe takes, in
// ms. everyapp.module.css has the same wipe.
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
  apps: { title: string; lede: string; stays: string; app?: string };
  group: ExampleGroup;
  /** The group's cloud: how big it is, and which shape. */
  cloud: { members: number; seed: number };
  id?: string;
  children?: ReactNode;
}) {
  const atRef = useRef(0);
  const pictureRef = useRef<HTMLDivElement>(null);

  const [at, setAt] = useState(0);
  // The app wiping in over the last one, and where the wipe is: set at the
  // right edge, then running to the left.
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

  // Set up once: whether it's in view.
  useEffect(() => {
    const picture = pictureRef.current;
    if (!picture) return;
    setLive(true);
    // It plays only while most of it is on screen and the page is showing.
    // Given more than one change at a time, the last is the latest.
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

  // The wipe: the new app is laid over the last one, cut off at the right
  // edge. Once that's been drawn the cut runs to the left; once it's there,
  // the last app goes.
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

      {/* Says which app is up when it doesn't play by itself, so it isn't
          heard every few seconds. */}
      <p className={s.sr} aria-live="polite">
        {moving ? "" : app.says}
      </p>
      {children}
    </section>
  );
}
