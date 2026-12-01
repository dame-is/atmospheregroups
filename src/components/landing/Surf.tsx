"use client";

import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import { Cloud, cloudBox } from "@/components/cloud/Cloud";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { DEMO_APPS, type DemoApp, type DemoAppKey } from "@/content/demo-apps";
import { BOOK_CLUB, GAME_NIGHT, RUN_CLUB } from "@/content/groups";
import { SURF } from "./copy";
import lo from "./liftoff.module.css";
import { Onward } from "./Onward";
import { STEPS, startShare } from "./start";
import s from "./surf.module.css";

// Surf: app windows cut through the paper onto one sky, with groups of every size in it. Which
// group is in which window is SURF in copy.ts; where the windows stand, and the small groups'
// trips between them, are in surf.module.css.

interface Look {
  tint: string;
  members: number;
  seed: number;
}

// The small groups match ARRIVALS in Squad.tsx; the biggest takes the pink from COLORS in
// clouds.ts. PLAIN is for a group without a look of its own.
const LOOKS = new Map<string, Look>([
  [GAME_NIGHT.name, { tint: "#c9b8ff", members: 14, seed: 12 }],
  [RUN_CLUB.name, { tint: "#93e6bb", members: 24, seed: 74 }],
  [BOOK_CLUB.name, { tint: "#eeb111", members: 58, seed: 40 }],
]);
const BIG: Look = { tint: "#ffa3c9", members: 36, seed: 74 };
const PLAIN: Look = { tint: "#f1eee6", members: 24, seed: 3 };

// The groups further off, unnamed, in paper white. `u` and `v` place the middle of each one's base
// across and down the wall, 0 to 1; `w` is its width as a share of the wall's; `o` its opacity.
const FAR = [
  { members: 22, seed: 7, u: 0.03, v: 0.3, w: 0.06, o: 0.34 },
  { members: 18, seed: 29, u: 0.1, v: 0.62, w: 0.05, o: 0.28 },
  { members: 26, seed: 11, u: 0.17, v: 0.2, w: 0.072, o: 0.38 },
  { members: 16, seed: 3, u: 0.25, v: 0.46, w: 0.046, o: 0.28 },
  { members: 20, seed: 19, u: 0.32, v: 0.27, w: 0.058, o: 0.32 },
  { members: 24, seed: 41, u: 0.39, v: 0.58, w: 0.066, o: 0.34 },
  { members: 18, seed: 53, u: 0.46, v: 0.16, w: 0.05, o: 0.3 },
  { members: 22, seed: 61, u: 0.53, v: 0.4, w: 0.064, o: 0.36 },
  { members: 16, seed: 23, u: 0.6, v: 0.66, w: 0.048, o: 0.28 },
  { members: 26, seed: 37, u: 0.67, v: 0.25, w: 0.074, o: 0.38 },
  { members: 18, seed: 47, u: 0.74, v: 0.5, w: 0.052, o: 0.3 },
  { members: 20, seed: 5, u: 0.81, v: 0.14, w: 0.056, o: 0.32 },
  { members: 24, seed: 67, u: 0.88, v: 0.36, w: 0.068, o: 0.36 },
  { members: 16, seed: 13, u: 0.95, v: 0.56, w: 0.046, o: 0.28 },
];

// How long a lap takes, in ms, and its easing.
const LAP = 6000;
const LAP_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
// How far the biggest group sways to either side, as a share of its width. Matches the sway
// keyframes in surf.module.css.
const SWAY = 0.04;
// How far the groups further off go in a lap, as a share of the groups in front's distance. Their
// own drift speed is --drift in surf.module.css.
const FAR_LAP = 0.3;
// How far a mouse at the part's edge leans each layer, in px: the groups in front toward it, the
// ones further off away.
const LEAN = { near: 8, far: -12 };

// LAP_EASE as a function, for the far groups, which the lap moves on frame by frame.
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

const APPS = Object.fromEntries(DEMO_APPS.map((a) => [a.key, a])) as Record<DemoAppKey, DemoApp>;

interface Pane {
  /** Its data-slot, which surf.module.css places in the wall. */
  slot: string;
  name: string;
  kind: string;
  /** The biggest group's own site. */
  own?: boolean;
}

const PANES: Pane[] = [
  ...SURF.small.map(({ app }, i) => ({
    slot: `small-${i}`,
    name: APPS[app].name,
    kind: APPS[app].short,
  })),
  ...SURF.big.apps.map((app, i) => ({
    slot: `big-${i}`,
    name: APPS[app].name,
    kind: APPS[app].short,
  })),
  { slot: "site", name: SURF.big.site, kind: SURF.big.place, own: true },
];

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const list = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items[0];

// The picture, described for screen readers.
const FIGURE = [
  "Apps' windows cut through the paper, all looking out on the same open sky, with smaller, paler groups drifting further off.",
  ...SURF.small.map(
    ({ group, app }) =>
      `In ${APPS[app].name}, ${lower(APPS[app].kind)}, ${group.name}, ${group.detail}.`,
  ),
  `${SURF.big.group.name}, ${SURF.big.what} with ${SURF.big.group.detail}, shows through ${list([...SURF.big.apps.map((app) => APPS[app].name), "its own site"])} at once.`,
].join(" ");

const LINE = SURF.line.replace(/\.$/, "");

// The small groups, smallest first, each with how it's drawn.
const SMALL = SURF.small.map(({ group }) => {
  const look = LOOKS.get(group.name) ?? PLAIN;
  return { group, look, aspect: cloudBox(look.members, look.seed).aspect };
});

// The groups in front, in one window's copy of the sky: the biggest and the small ones. `copy` 1
// is the second set, which .again puts --round to the right so it comes into place during a lap.
function Near({ slot, copy }: { slot: string; copy: number }) {
  return (
    <>
      <span className={s.big}>
        <span className={s.rise} style={{ "--i": SMALL.length } as CSSProperties}>
          <span className={s.sway}>
            <Cloud
              members={BIG.members}
              seed={BIG.seed}
              on="sky"
              tint={BIG.tint}
              id={`surf-${slot}-${copy}-big`}
            />
            <span className={s.bigName}>
              <b>{SURF.big.group.name}</b>
              <span>{SURF.big.group.detail}</span>
            </span>
          </span>
        </span>
      </span>
      {SMALL.map(({ group, look, aspect }, i) => (
        <span
          key={group.name}
          className={s.traveler}
          data-g={i}
          style={{ "--aspect": aspect } as CSSProperties}
        >
          <span className={s.rise} style={{ "--i": i } as CSSProperties}>
            <span className={s.bob}>
              <Cloud
                members={look.members}
                seed={look.seed}
                on="sky"
                tint={look.tint}
                id={`surf-${slot}-${copy}-${i}`}
              />
            </span>
            <span className={s.name}>
              <b>{group.name}</b>
              <span>{group.detail}</span>
            </span>
          </span>
        </span>
      ))}
    </>
  );
}

// The groups further off, in the sky behind the wall.
function Far({ copy }: { copy: number }) {
  return FAR.map((f, k) => (
    <span
      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list, in order
      key={k}
      className={s.farCloud}
      style={{ "--u": f.u, "--v": f.v, "--fw": f.w, "--o": f.o } as CSSProperties}
    >
      <Cloud members={f.members} seed={f.seed} on="sky" id={`surf-far-${copy}-${k}`} />
    </span>
  ));
}

interface Lap {
  anims: Animation[];
  raf: number;
}

export function Surf({ next }: { next: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const roomRef = useRef<HTMLButtonElement>(null);
  const [play, setPlay] = useState(false);
  const [away, setAway] = useState(true);
  // Null until the reduced motion setting is known.
  const still = useReducedMotion();
  // The lap in progress, if any.
  const lapRef = useRef<Lap | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // A part whose top is already above the middle of the screen at load plays at once.
    if (root.getBoundingClientRect().top < window.innerHeight * 0.5) setPlay(true);

    // Otherwise it plays once startShare is on screen, and moves only while some of it is in view.
    // IntersectionObserver can batch entries; the last one is current.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        setAway(!entry.isIntersecting);
        if (entry.intersectionRatio >= startShare(root)) setPlay(true);
      },
      // A part that only touches the viewport's edge, as after an Onward link, isn't in view.
      { threshold: STEPS, rootMargin: "-1px 0px" },
    );
    io.observe(root);
    if (still !== false) return () => io.disconnect();

    // A mouse leans the layers, not touch. The transition on .near and .far eases each lean.
    const nears = Array.from(root.querySelectorAll<HTMLElement>(`.${s.near}`));
    const fars = Array.from(root.querySelectorAll<HTMLElement>(`.${s.far}`));
    let toward = 0;
    let raf = 0;
    const lean = () => {
      raf = 0;
      for (const el of nears) el.style.translate = `${(toward * 2 * LEAN.near).toFixed(1)}px 0`;
      for (const el of fars) el.style.translate = `${(toward * 2 * LEAN.far).toFixed(1)}px 0`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = root.getBoundingClientRect();
      toward = Math.min(0.5, Math.max(-0.5, (e.clientX - r.left) / r.width - 0.5));
      if (!raf) raf = requestAnimationFrame(lean);
    };
    const onLeave = () => {
      toward = 0;
      if (!raf) raf = requestAnimationFrame(lean);
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      for (const el of [...nears, ...fars]) el.style.translate = "";
      const lap = lapRef.current;
      if (lap) {
        cancelAnimationFrame(lap.raf);
        for (const a of lap.anims) a.cancel();
        root.removeAttribute("data-lap");
        lapRef.current = null;
      }
    };
  }, [still]);

  // A lap: a click on a window, or a key press on the button, moves the groups in front left by
  // --round while their second copy (.again) comes into place, so they end where they began.
  // --round is the wall's width, or more where the biggest group, swaying included, runs past it,
  // so none of it shows when the lap ends. The far groups' drift animations are pushed ahead by
  // FAR_LAP of that frame by frame. The wall is one button, so one tab stop; a key press
  // (e.detail 0) works anywhere on it, a pointer only on a window.
  const surf = (e: MouseEvent<HTMLButtonElement>) => {
    const root = rootRef.current;
    const room = roomRef.current;
    if (!root || !room || still !== false || lapRef.current) return;
    if (e.detail !== 0 && !(e.target as Element).closest("[data-slot]")) return;
    const w = room.offsetWidth;
    const big = root.querySelector<HTMLElement>(`.${s.lap} > .${s.big}`);
    const reach = big ? big.offsetLeft + big.offsetWidth * (1 + SWAY) : 0;
    const round = Math.ceil(Math.max(w, reach));
    const laps = Array.from(root.querySelectorAll<HTMLElement>(`.${s.lap}`));
    for (const el of laps) el.style.setProperty("--round", `${round}px`);
    root.setAttribute("data-lap", "");
    const anims = laps.map((el) =>
      el.animate(
        { translate: ["0px 0px", `${-round}px 0px`] },
        { duration: LAP, easing: LAP_EASE },
      ),
    );
    const drifts = Array.from(root.querySelectorAll<HTMLElement>(`.${s.drift}`)).flatMap((el) =>
      el.getAnimations(),
    );
    const from = drifts.map((a) => Number(a.currentTime ?? 0));
    const ahead = drifts.map(
      (a) => FAR_LAP * (round / w) * Number(a.effect?.getComputedTiming().duration ?? 0),
    );
    const lap: Lap = { anims, raf: 0 };
    lapRef.current = lap;
    const t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, (now - t0) / LAP);
      drifts.forEach((a, k) => {
        a.currentTime = from[k] + (now - t0) + ahead[k] * easeInOut(u);
      });
      lap.raf = u < 1 ? requestAnimationFrame(step) : 0;
    };
    lap.raf = requestAnimationFrame(step);
    Promise.all(anims.map((a) => a.finished))
      .then(() => {
        if (lapRef.current !== lap) return;
        root.removeAttribute("data-lap");
        lapRef.current = null;
      })
      .catch(() => {});
  };

  return (
    <section
      ref={rootRef}
      id="lo-surf"
      className={s.surf}
      data-play={play || undefined}
      data-away={away || undefined}
      aria-labelledby="lo-surf-h"
    >
      <h2 id="lo-surf-h" className={s.title} aria-label={SURF.line}>
        <span aria-hidden="true">
          {LINE}
          <span className={s.stop}>.</span>
        </span>
      </h2>

      <div className={s.wall}>
        <p className="visually-hidden">{FIGURE}</p>
        {/* With reduced motion the button does nothing, so it's disabled and hidden from screen
            readers. */}
        <button
          ref={roomRef}
          type="button"
          className={s.room}
          aria-label={SURF.round}
          aria-hidden={still !== false || undefined}
          disabled={still !== false}
          onClick={surf}
        >
          <span className={s.sky}>
            <span className={s.field} />
            <span className={s.far}>
              <span className={s.drift}>
                <Far copy={0} />
                <span className={s.again}>
                  <Far copy={1} />
                </span>
              </span>
            </span>
          </span>
          {PANES.map((pane) => (
            <span
              key={pane.slot}
              className={s.pane}
              data-slot={pane.slot}
              data-own={pane.own || undefined}
            >
              <span className={s.view}>
                <span className={s.near}>
                  <span className={s.lap}>
                    <Near slot={pane.slot} copy={0} />
                    <span className={s.again}>
                      <Near slot={pane.slot} copy={1} />
                    </span>
                  </span>
                </span>
              </span>

              <span className={s.bar}>
                <b>{pane.name}</b>
                <span className={s.kind}>{pane.kind}</span>
                <span className={s.controls}>
                  <i />
                  <i />
                  <i />
                </span>
              </span>
            </span>
          ))}
        </button>
      </div>

      <p className={`${lo.note} ${s.note}`}>{SURF.note}</p>
      <Onward to={next} className={lo.corner} />
    </section>
  );
}
