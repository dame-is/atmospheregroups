"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Cloud, cloudBox } from "@/components/cloud/Cloud";
import { DEMO_APPS, type DemoApp, type DemoAppKey } from "@/content/demo-apps";
import { BOOK_CLUB, GAME_NIGHT, RUN_CLUB } from "@/content/groups";
import { SURF } from "./copy";
import lo from "./liftoff.module.css";
import { Onward } from "./Onward";
import { STEPS, startShare } from "./start";
import s from "./surf.module.css";

// The landing page's fifth part: surf the web, together. Picked by Dame on
// 2026-12-01 from mockups, a blend of two of them: apps' windows cut through
// the paper onto one open sky, and groups of every size out in that sky.
// Until then the book club rode a band naming kinds of groups.
//
// The paper is the deeper paper, so it steps away from the paper part above,
// and the windows stand on the grid's columns. Each window is an app, made
// up like the apps in "Same group, every app." (demo-apps.ts), and looks out
// on the same sky: each has its own copy of it, moved by where the window is
// in the wall, so the sky, its horizon and what's in it run on from one
// window to the next. A small group fits in one app's window, the one it
// would meet in. The biggest group doesn't fit in any: it shows in pieces
// through three windows at once, two apps and its own site. Which group is
// in which window is in copy.ts (SURF); where the windows stand, for each
// width, is in surf.module.css, and so are the small groups' trips to each
// other's windows. Each small group is in every window's copy of the sky,
// so wherever it goes, the window it's in shows it, and between windows the
// wall hides it.
//
// The groups are clouds in their own colors (Cloud.tsx), the way Liftoff
// draws them once they're out under the sky, and the three small ones are
// drawn as they are in the part after this one (Squad.tsx), where the same
// three come into Nia's app. They rise into the sky, smallest first, once a
// third of the screen has scrolled to the part (start.ts), as the parts
// before it play. Then, for as long as it's on screen, they surf: the
// biggest drifts to and fro behind its windows, and every so often two of
// the small ones go to each other's windows and back. A part that's already
// on screen or above it when the page loads plays straight away. With
// reduced motion they're at home and still, and without scripts they rise
// as the page opens (surf.module.css).

interface Look {
  tint: string;
  members: number;
  seed: number;
}

// The small groups as Squad.tsx draws them, and the biggest in the pink of
// Liftoff's groups out under the sky (clouds.ts).
const LOOKS = new Map<string, Look>([
  [GAME_NIGHT.name, { tint: "#c9b8ff", members: 14, seed: 12 }],
  [RUN_CLUB.name, { tint: "#93e6bb", members: 24, seed: 74 }],
  [BOOK_CLUB.name, { tint: "#eeb111", members: 58, seed: 40 }],
]);
const BIG: Look = { tint: "#ffa3c9", members: 36, seed: 74 };
const PLAIN: Look = { tint: "#f1eee6", members: 24, seed: 3 };

const APPS = Object.fromEntries(DEMO_APPS.map((a) => [a.key, a])) as Record<DemoAppKey, DemoApp>;

interface Pane {
  /** Where it stands in the wall, for surf.module.css. */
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

// What the picture shows, for anyone who can't see it. A draft, like the
// rest of the words.
const FIGURE = [
  "Apps' windows cut through the paper, all looking out on the same open sky.",
  ...SURF.small.map(
    ({ group, app }) =>
      `In ${APPS[app].name}, ${lower(APPS[app].kind)}, ${group.name}, ${group.detail}.`,
  ),
  `${SURF.big.group.name}, ${SURF.big.what} with ${SURF.big.group.detail}, is too big for any one window: it shows through ${list([...SURF.big.apps.map((app) => APPS[app].name), "its own site"])} at once.`,
].join(" ");

const LINE = SURF.line.replace(/\.$/, "");

// The small groups, smallest first, each with how it's drawn.
const SMALL = SURF.small.map(({ group }) => {
  const look = LOOKS.get(group.name) ?? PLAIN;
  return { group, look, aspect: cloudBox(look.members, look.seed).aspect };
});

export function Surf({ next }: { next: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  const [away, setAway] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (root.getBoundingClientRect().top < window.innerHeight * 0.5) setPlay(true);
    // It plays once a third of the screen is taken up by it (start.ts), and
    // its clouds drift only while some of it is on screen. The browser can
    // hand over more than one change at a time, oldest first, so it goes by
    // the last one.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        setAway(!entry.isIntersecting);
        if (entry.intersectionRatio >= startShare(root)) setPlay(true);
      },
      { threshold: STEPS },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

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

      <div className={s.wall} role="img" aria-label={FIGURE}>
        <div className={s.room}>
          {PANES.map((pane) => (
            <div
              key={pane.slot}
              className={s.pane}
              data-slot={pane.slot}
              data-own={pane.own || undefined}
            >
              <div className={s.view}>
                <div className={s.field} />
                <div className={s.big}>
                  <div className={s.rise} style={{ "--i": SMALL.length } as CSSProperties}>
                    <div className={s.sway}>
                      <Cloud
                        members={BIG.members}
                        seed={BIG.seed}
                        on="sky"
                        tint={BIG.tint}
                        id={`surf-${pane.slot}-big`}
                      />
                      <p className={s.bigName}>
                        <b>{SURF.big.group.name}</b>
                        <span>{SURF.big.group.detail}</span>
                      </p>
                    </div>
                  </div>
                </div>
                {SMALL.map(({ group, look, aspect }, i) => (
                  <div
                    key={group.name}
                    className={s.traveler}
                    data-g={i}
                    style={{ "--aspect": aspect } as CSSProperties}
                  >
                    <div className={s.rise} style={{ "--i": i } as CSSProperties}>
                      <div className={s.bob}>
                        <Cloud
                          members={look.members}
                          seed={look.seed}
                          on="sky"
                          tint={look.tint}
                          id={`surf-${pane.slot}-${i}`}
                        />
                      </div>
                      <p className={s.name}>
                        <b>{group.name}</b>
                        <span>{group.detail}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className={s.bar}>
                <b>{pane.name}</b>
                <span className={s.kind}>{pane.kind}</span>
                <span className={s.controls}>
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className={`${lo.note} ${s.note}`}>{SURF.note}</p>
      <Onward to={next} className={lo.corner} />
    </section>
  );
}
