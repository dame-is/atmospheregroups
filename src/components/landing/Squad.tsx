import type { CSSProperties } from "react";
import { Cloud, cloudBox } from "@/components/cloud/Cloud";
import { BOOK_CLUB, type ExampleGroup, GAME_NIGHT, RUN_CLUB } from "@/content/groups";
import s from "./squad.module.css";

// The picture in the landing page's part for app makers (Bring.tsx), which
// began at the top of their own page: someone brings their groups
// into an app the first time they sign in. The app is drawn as a window, the
// way Liftoff draws FriendCorp's, and it opens empty, with the line every app
// maker knows: no groups yet, invite your friends. Then Nia signs in. Her
// groups are clouds in the sky over the app, drawn in their own colors the
// way Liftoff's are once they're out, and one at a time a line comes down
// from each cloud's account and the group shows up in the app, with its
// people and the role she holds in it. The clouds stay in the sky: the group
// lives on its own account, and the app shows it.
//
// It plays once, by CSS alone, as the page opens (squad.module.css). With
// reduced motion, on paper and before the styles load, it's the end of it:
// her groups in the app. Further down a page, as on the landing page, it can
// be `held` at its start, the app empty and
// the sky clear, until the page lets it go as it comes into view. Without
// scripts nothing would let it go, so there it plays as the page opens.
//
// Its sky is whatever it stands on (`on`): the field on the landing page,
// where the makers' page had the sky. The clouds there are drawn for it (Cloud.tsx). The
// groups' pictures in the app stay on their own patch of sky.
//
// Nia, her groups and their roles are made up, like the rest of
// src/content/groups.ts, and the words in the app are a draft for Dame.

// Everything is measured in units, 440 to the picture's width (--u in
// squad.module.css), so it scales as one and the lines meet what they join.
const W = 440;
const SKY = 136; // the sky over the app
const BAR = 26; // the window's title bar
const HEAD = 34; // the app's own header, under it
const GAP = 6; // above the cards
const PAD = 12; // inside a card, above its picture
const SIDE = 12; // either side of the cards
const BETWEEN = 8; // between the cards
const CARD = (W - 2 * SIDE - 2 * BETWEEN) / 3;
// Where each line ends: the top of the group's picture in its card.
const END = SKY + BAR + HEAD + GAP + PAD;

interface Arrival {
  group: ExampleGroup;
  tint: string;
  cloud: { members: number; seed: number };
  /** The cloud's width, and how far down the sky its base is, in units. */
  width: number;
  base: number;
  /** What Nia is in the group. Groups name their own roles. */
  role: string;
}

// Liftoff's colors for the groups out under the sky (clouds.ts): the book
// club in the signal mustard, the others paler.
const ARRIVALS: Arrival[] = [
  {
    group: RUN_CLUB,
    tint: "#93e6bb",
    cloud: { members: 24, seed: 74 },
    width: 104,
    base: 112,
    role: "Pace lead",
  },
  {
    group: BOOK_CLUB,
    tint: "#eeb111",
    cloud: { members: 58, seed: 40 },
    width: 132,
    base: 122,
    role: "Member",
  },
  {
    group: GAME_NIGHT,
    tint: "#c9b8ff",
    cloud: { members: 14, seed: 12 },
    width: 90,
    base: 102,
    role: "Admin",
  },
];

const NIA = "#ff6f61";

const n = (v: number) => Number(v.toFixed(2));

// Where each cloud goes, so that its account sits straight over the group's
// picture in its card, and where its line starts.
const PLACED = ARRIVALS.map((a, i) => {
  const box = cloudBox(a.cloud.members, a.cloud.seed);
  const h = a.width / box.aspect;
  const x = SIDE + CARD / 2 + i * (CARD + BETWEEN);
  const top = a.base - h;
  return {
    ...a,
    x,
    left: x - box.account.x * a.width,
    top,
    from: top + box.account.y * h,
  };
});

const LABEL = `An app's groups page, drawn as a window under an open sky. At first it's empty: no groups yet, start one and invite your friends. Then Nia signs in, and her three groups come into the app one at a time, each joined by a line to its own cloud in the sky above: ${ARRIVALS.map((a) => `${a.group.name}, ${a.group.detail}, where she's ${a.role === "Member" ? "a member" : `the ${a.role.toLowerCase()}`}`).join("; ")}.`;

export function Squad({
  className,
  held,
  away,
  on = "sky",
}: {
  className?: string;
  held?: boolean;
  /** Off screen, so the moves that never end can rest. */
  away?: boolean;
  /** What the picture stands on, which its clouds are drawn for. */
  on?: "sky" | "field";
}) {
  return (
    <figure
      className={`${s.squad} ${className ?? ""}`}
      data-held={held || undefined}
      data-away={away || undefined}
    >
      <div className={s.picture} role="img" aria-label={LABEL}>
        <div className={s.sky}>
          {PLACED.map((a, i) => (
            <div
              key={a.group.name}
              className={s.cloud}
              style={
                { "--i": i, "--x": n(a.left), "--y": n(a.top), "--w": a.width } as CSSProperties
              }
            >
              <Cloud members={a.cloud.members} seed={a.cloud.seed} on={on} tint={a.tint} />
            </div>
          ))}
        </div>

        <div className={s.window}>
          <div className={s.bar}>
            <b>Your app</b>
            <span className={s.controls}>
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={s.head}>
            <b>Groups</b>
            <span className={s.who}>
              <span className={s.signIn}>Sign in</span>
              <span className={s.nia}>
                <i style={{ background: NIA }} />
                Nia
              </span>
            </span>
          </div>
          <div className={s.body}>
            <ul className={s.cards}>
              {PLACED.map((a, i) => (
                <li key={a.group.name} className={s.card} style={{ "--i": i } as CSSProperties}>
                  <span className={s.av}>
                    <Cloud
                      members={a.cloud.members}
                      seed={a.cloud.seed}
                      on="sky"
                      tint={a.tint}
                      id={`squad-av-${i}`}
                      className={s.avCloud}
                    />
                  </span>
                  <b className={s.name}>{a.group.name}</b>
                  <span className={s.detail}>{a.group.detail}</span>
                  <span className={s.faces}>
                    {a.group.people.slice(0, 4).map((p) => (
                      <i key={p.initial + p.color} style={{ background: p.color }} />
                    ))}
                  </span>
                  <span className={s.role}>{a.role}</span>
                </li>
              ))}
            </ul>
            <div className={s.empty}>
              <b>No groups yet</b>
              <span>Start one and invite your friends.</span>
              <span className={s.create}>Create a group</span>
            </div>
          </div>
        </div>

        <svg className={s.lines} viewBox={`0 0 ${W} ${END}`} aria-hidden="true">
          <defs>
            {/* Paper on the sky, ink once it's over the app. */}
            <linearGradient
              id="squad-thread"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2={END}
            >
              <stop offset={n(SKY / END)} className={s.onSky} />
              <stop offset={n(SKY / END)} className={s.onApp} />
            </linearGradient>
            <linearGradient
              id="squad-beads"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2={END}
            >
              <stop offset={n(SKY / END)} className={s.beadSky} />
              <stop offset={n(SKY / END)} className={s.beadApp} />
            </linearGradient>
          </defs>
          {PLACED.map((a, i) => (
            <g key={a.group.name} style={{ "--i": i } as CSSProperties}>
              <line
                x1={n(a.x)}
                y1={n(a.from)}
                x2={n(a.x)}
                y2={END}
                pathLength={1}
                className={s.thread}
                stroke="url(#squad-thread)"
              />
              <line
                x1={n(a.x)}
                y1={n(a.from)}
                x2={n(a.x)}
                y2={END}
                className={s.beads}
                stroke="url(#squad-beads)"
              />
            </g>
          ))}
        </svg>
      </div>
      <figcaption>Nia signs in for the first time, and her groups come with her.</figcaption>
    </figure>
  );
}
