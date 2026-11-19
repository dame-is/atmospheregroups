"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BOOK_CLUB } from "@/content/groups";
import { prefersReducedMotion } from "../breakout/useScene";
import { cloudPaths } from "./clouds";
import { EVERY } from "./copy";
import e from "./every.module.css";
import { Onward } from "./Onward";

// Under the doors, before the projects: the same group in one app after
// another. It's Flight's idea (direction 3) in Liftoff's look. The book
// club's cloud, the one the page follows, stays put in the sky, while the
// apps change on the ground under it, each one standing on the horizon the
// way the projects' pictures do. A line runs from the cloud's account to
// wherever the app in front shows the group, as the line down to the band
// does in "Surf the web, together." (Parts.tsx). Each app draws the group its
// own way, and what doesn't change is the group: its picture, its name, its
// 214 members.
//
// It plays on its own while it's in view, an app every few seconds, with a
// bar under each app's name that fills as it plays. Picking an app stops it
// there, and Play starts it again. With reduced motion it doesn't play by
// itself and nothing moves. Without scripts the first app stands alone.
//
// The way down to `next`, the part after it, stands at the end of the row of
// apps, beside Play and Pause as it is in the opening's controls. On a phone
// it goes under them, so the apps keep the row.
//
// The apps are made up, and so is everything that happens in them; only the
// books in the reading app's poll are real. The wording is a draft for Dame
// to rewrite (copy.ts).

const CLOUD = cloudPaths(0);
const VIEW = `${-CLOUD.w / 2} ${-CLOUD.h / 2} ${CLOUD.w} ${CLOUD.h}`;
const NAME = BOOK_CLUB.name;
const MEMBERS = 214;

// How long each app stays up while it plays, and how long the last takes to
// sink and the next to come up, in ms. every.module.css has the same timing.
const DWELL = 4600;
const SWAP = 900;

type Mode = "play" | "pause" | "stop";

interface Line {
  w: number;
  h: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Where an element is within the picture. Unlike its box on screen, this
// doesn't move while the app it's in sinks or comes up.
function rectIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

// The book club's cloud, as the parts above draw it: three sheets, the two in
// front cut off where the back one ends, and its account.
function Cloud() {
  const clip = useId();
  return (
    <svg viewBox={VIEW} className={e.mark} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={CLOUD.sheets[0]} />
        </clipPath>
      </defs>
      <path d={CLOUD.sheets[0]} className={e.back} />
      <g clipPath={`url(#${clip})`}>
        <path d={CLOUD.sheets[1]} className={e.middle} />
        <path d={CLOUD.sheets[2]} className={e.front} />
      </g>
      <circle
        cx={CLOUD.account.x}
        cy={CLOUD.account.y}
        r={CLOUD.account.r}
        className={e.ring}
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={CLOUD.account.x}
        cy={CLOUD.account.y}
        r={CLOUD.account.r * 0.51}
        className={e.dot}
      />
    </svg>
  );
}

// The group's picture in an app: its cloud on a patch of sky, cropped the
// app's way. The line from the sky ends here.
function Avatar({ crop }: { crop: "circle" | "square" | "round" }) {
  return (
    <span className={e.av} data-crop={crop} data-av="">
      <Cloud />
    </span>
  );
}

function Who({ crop, note }: { crop: "circle" | "square" | "round"; note: string }) {
  return (
    <span className={e.who}>
      <Avatar crop={crop} />
      <span className={e.whoText}>
        <b>{NAME}</b>
        <small>{note}</small>
      </span>
    </span>
  );
}

// Real books, as in Flight's reading app; the votes are made up.
const POLL = [
  ["Piranesi", 41],
  ["Braiding Sweetgrass", 37],
  ["The Left Hand of Darkness", 29],
] as const;

function Books() {
  return (
    <>
      <div className={e.head}>
        <Who crop="circle" note={`${MEMBERS} members · Meets Thursdays`} />
        <span className={e.chip}>Member</span>
      </div>
      <div className={e.tabs}>
        <span data-on="">Reading</span>
        <span>Bookshelf</span>
        <span>Polls</span>
        <span>Members</span>
      </div>
      <div className={e.reading}>
        <span className={e.cover}>
          <i />
          <i className={e.short} />
        </span>
        <span className={e.readingText}>
          <small>Reading for Thursday</small>
          <b>Chapter nine to the end</b>
          <span className={e.progress}>
            <i />
          </span>
          <small>131 of {MEMBERS} have finished</small>
        </span>
      </div>
      <div className={e.poll}>
        <small>Vote for December's book</small>
        {POLL.map(([title, votes]) => (
          <span key={title} className={e.vote}>
            <span>{title}</span>
            <i style={{ transform: `scaleX(${votes / POLL[0][1]})` }} />
            <b>{votes}</b>
          </span>
        ))}
      </div>
    </>
  );
}

function Calendar() {
  return (
    <>
      <div className={e.hosted}>
        <Who crop="square" note={`Hosting · ${MEMBERS} members`} />
      </div>
      <div className={e.event}>
        <span className={e.date}>
          <small>Thu</small>
          <b>19</b>
          <small>Nov</small>
        </span>
        <span className={e.eventText}>
          <b>Book night</b>
          <small>7 pm · Room B, Oak Hill Library</small>
          <span className={e.going}>
            <span className={e.faces}>
              {BOOK_CLUB.people.slice(0, 4).map((p) => (
                <i key={p.initial + p.color} style={{ background: p.color }} />
              ))}
            </span>
            23 going
          </span>
          <span className={e.rsvp}>I'm going</span>
        </span>
      </div>
      <p className={e.about}>
        Chapter nine to the end. Tea and biscuits, as usual. New readers welcome.
      </p>
    </>
  );
}

function Chat() {
  return (
    <>
      <div className={e.head}>
        <Who crop="circle" note={`${MEMBERS} members`} />
      </div>
      <div className={e.log}>
        <p className={e.in}>
          <b>Maya</b>
          See you Thursday at 7.
        </p>
        <p className={e.out}>I'll bring snacks</p>
        <p className={e.in}>
          <b>Nia</b>
          Same room as last time?
        </p>
      </div>
      <span className={e.composer}>Message {NAME}</span>
    </>
  );
}

const TONES = ["sky", "field", "signal", "lilac", "pale", "signal", "sky", "field"] as const;

function Photos() {
  return (
    <>
      <div className={e.head}>
        <Who crop="round" note={`Summer picnic · 38 photos · ${MEMBERS} members`} />
      </div>
      <div className={e.photos}>
        {TONES.map((tone, k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of tiles
          <i key={k} data-tone={tone} />
        ))}
      </div>
    </>
  );
}

const VIEWS = { books: Books, calendar: Calendar, chat: Chat, photos: Photos } as const;

export function Every({ next }: { next: string }) {
  const pictureRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);
  const windowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const atRef = useRef(0);

  const [at, setAt] = useState(0);
  const [prev, setPrev] = useState(-1);
  // The run of the bar under the app that's up, so it starts again each time.
  const [run, setRun] = useState(0);
  const [mode, setMode] = useState<Mode>("play");
  const [seen, setSeen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [live, setLive] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [line, setLine] = useState<Line | null>(null);

  const moving = live && !reduced;
  const playing = moving && mode === "play";

  // Put an app up, the one before it sliding off as it comes in.
  const show = useCallback((i: number) => {
    const n = EVERY.apps.length;
    const next = ((i % n) + n) % n;
    if (next === atRef.current) return;
    setPrev(atRef.current);
    atRef.current = next;
    setAt(next);
    setRun((r) => r + 1);
  }, []);

  // Where the line runs: from the cloud's account to the group's picture in
  // the app that's up.
  const measure = useCallback(() => {
    const pic = pictureRef.current;
    const cloud = cloudRef.current;
    const av = windowRefs.current[atRef.current]?.querySelector<HTMLElement>("[data-av]");
    if (!pic || !cloud || !av) return;
    const c = rectIn(cloud, pic);
    const a = rectIn(av, pic);
    setLine({
      w: pic.offsetWidth,
      h: pic.offsetHeight,
      x1: c.x + c.w * (0.5 + CLOUD.account.x / CLOUD.w),
      y1: c.y + c.h * (0.5 + CLOUD.account.y / CLOUD.h),
      x2: a.x + a.w / 2,
      y2: a.y + a.h / 2,
    });
  }, []);

  // Set up once: whether it moves, whether it's in view, and the line.
  useEffect(() => {
    const pic = pictureRef.current;
    if (!pic) return;
    setReduced(prefersReducedMotion());
    setLive(true);
    // It plays only while most of it is on screen and the page is showing.
    let inView = false;
    const update = () => setSeen(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.5;
        update();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(pic);
    document.addEventListener("visibilitychange", update);
    const ro = new ResizeObserver(measure);
    ro.observe(pic);
    document.fonts?.ready.then(measure);
    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [measure]);

  // A new app: the line lets go while the apps change, and comes back to the
  // group's place in the new one.
  useEffect(() => {
    if (prev < 0) return;
    measure();
    if (reduced) return;
    setSwapping(true);
    const t = window.setTimeout(() => setSwapping(false), SWAP);
    return () => window.clearTimeout(t);
  }, [prev, reduced, measure]);

  const pick = (i: number) => {
    setMode("stop");
    show(i);
  };

  const toggle = () => {
    if (mode === "play") setMode("pause");
    else {
      // From a stop, the app that's up gets its full time again.
      if (mode === "stop") setRun((r) => r + 1);
      setMode("play");
    }
  };

  const app = EVERY.apps[at];

  return (
    <section
      id="lo-every"
      className={e.every}
      aria-labelledby="lo-every-h"
      data-live={live || undefined}
    >
      <h2 id="lo-every-h" className={e.title}>
        {EVERY.title}
      </h2>
      <p className={e.lede}>{EVERY.lede}</p>

      <div
        ref={pictureRef}
        className={e.picture}
        role="img"
        aria-label={`${NAME}'s cloud in the sky over a field, linked to one app after another on the ground: a reading app, a calendar, a chat app and a photos app. Each shows the same group, with its ${MEMBERS} members.`}
      >
        <div className={e.apps}>
          {EVERY.apps.map((a, i) => {
            const View = VIEWS[a.key];
            return (
              <div
                key={a.key}
                ref={(el) => {
                  windowRefs.current[i] = el;
                }}
                className={e.window}
                data-app={a.key}
                data-pos={i === at ? "here" : i === prev && swapping ? "gone" : "wait"}
              >
                <div className={e.bar}>
                  <span className={e.url}>{a.at}</span>
                </div>
                <div className={e.body}>
                  <View />
                </div>
              </div>
            );
          })}
        </div>

        {line ? (
          <svg
            className={e.tether}
            aria-hidden="true"
            viewBox={`0 0 ${line.w} ${line.h}`}
            data-on={!swapping || undefined}
            data-still={!moving || undefined}
          >
            <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className={e.thread} />
            <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className={e.beads} />
          </svg>
        ) : null}

        <div className={e.group}>
          <div ref={cloudRef} className={e.cloud}>
            <Cloud />
          </div>
          <span className={e.groupName}>{NAME}</span>
          <span className={e.groupMeta}>{MEMBERS} members, 3 roles</span>
        </div>
      </div>

      <div className={e.row}>
        <fieldset className={e.switch}>
          <legend className={e.sr}>Apps</legend>
          {EVERY.apps.map((a, i) => {
            const up = i === at;
            return (
              <button
                key={a.key}
                type="button"
                className={e.pick}
                aria-pressed={up}
                onClick={() => pick(i)}
              >
                <span className={e.track} aria-hidden="true">
                  <span
                    key={up ? run : undefined}
                    className={e.fill}
                    data-run={
                      up && moving && mode !== "stop"
                        ? playing && seen
                          ? "on"
                          : "held"
                        : undefined
                    }
                    style={{ animationDuration: `${DWELL}ms` }}
                    onAnimationEnd={up ? () => show(i + 1) : undefined}
                  />
                </span>
                {a.label}
              </button>
            );
          })}
          {moving ? (
            <button
              type="button"
              className={e.toggle}
              onClick={toggle}
              aria-label={mode === "play" ? "Pause" : "Play"}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                {mode === "play" ? (
                  <path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" strokeWidth="2.2" />
                ) : (
                  <path d="M4.5 2.8v10.4L13 8Z" fill="currentColor" />
                )}
              </svg>
            </button>
          ) : null}
        </fieldset>
        <Onward to={next} className={e.onward} />
      </div>

      {/* Says which app is up once the section is in the reader's hands. */}
      <p className={e.sr} aria-live="polite">
        {playing ? "" : app.says}
      </p>
    </section>
  );
}
