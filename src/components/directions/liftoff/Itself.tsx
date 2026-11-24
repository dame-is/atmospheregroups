"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import bo from "../breakout/breakout.module.css";
import { BOX } from "../breakout/copy";
import { easeInOut, prefersReducedMotion } from "../breakout/useScene";
import { GROUPS } from "../orbit/data";
import { HATCH } from "./Box";
import { ITSELF, SMALL_PRINT } from "./copy";
import i from "./itself.module.css";
import { Onward } from "./Onward";

// Between the opening and "No more starting over." (Parts.tsx): the same six
// groups twice, one picture over the other, and a line between them that the
// reader drags. It's the slider from Commons (direction 5) in Liftoff's look.
//
// On the left is FriendCorp's app, drawn as the opening draws it (Box.tsx):
// a window with a black bar over it, tabs (not on a phone), a band of ads,
// and small print along the bottom. In it every group gets the same grey
// card, and the longer names are cut short. On the right the window is gone, there's sky over field as in
// the opening once the box has burst, and each group is drawn its own way,
// with the kind of app that might show it that way under it. The groups are
// the opening's (copy.ts), in the same places on both sides, so dragging the
// line turns one card at a time into the group it stands for.
//
// The first time it comes into view, the line sweeps across from the right,
// so the reader sees FriendCorp's side first and then the open one come out
// from under it. With reduced motion, or once the reader has taken hold of
// the line, it stays where it is. Without scripts it stands at the middle.
//
// Its wording is a draft for Dame to rewrite (copy.ts).

const START = 50;
// Where the line is before the sweep, and how long the sweep takes, in ms.
const FROM = 97;
const SWEEP = 1700;
const WAIT = 350;

// The ad spaces along the band: a few wide ones, sharing it. On a narrow
// window what doesn't fit wraps onto a second row, out of sight.
const AD_SPACES = Array.from({ length: 6 }, (_, k) => k);

const ROWS = ITSELF.groups.map((g) => ({ ...g, ...GROUPS[g.group] }));

// FriendCorp cuts every name to fit its one card.
const squeeze = (name: string) => (name.length > 16 ? `${name.slice(0, 15).trimEnd()}…` : name);

// What the picture shows, for anyone who can't see it.
const SAYS = `The same six groups, shown twice. On one side, in FriendCorp's app, each is the same grey card with a grey picture and a View group button, and the longer names are cut short. On the other, out under open sky, each is drawn its own way: ${ROWS.map(
  (g) => `${g.name} as ${g.looks}, ${g.place.toLowerCase()}`,
).join("; ")}.`;

function Corp() {
  return (
    <div className={i.corp} aria-hidden="true">
      <div className={i.lid}>
        <span>{BOX.app}</span>
        <span className={i.dots}>
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className={i.tabs}>
        <span data-on="">Your groups</span>
        <span>Discover</span>
        <span>Messages</span>
      </div>
      <div className={i.band}>
        <span className={i.ads}>
          {AD_SPACES.map((k) => (
            <span key={k} className={i.ad}>
              <svg className={i.hatch} aria-hidden="true">
                <path d={HATCH} />
              </svg>
              <span className={i.mark}>Ad</span>
            </span>
          ))}
        </span>
      </div>
      <ul className={i.cells}>
        {ROWS.map((g) => (
          <li key={g.key} className={i.cell}>
            <span className={i.card}>
              <span className={i.cover} />
              <span className={i.row}>
                <span className={i.avatar} />
                <span className={i.text}>
                  <b>{squeeze(g.name)}</b>
                  <span>Group · {g.members} members</span>
                </span>
              </span>
              <span className={i.button}>View group</span>
            </span>
          </li>
        ))}
      </ul>
      <p className={i.floor}>{SMALL_PRINT[0].text}</p>
    </div>
  );
}

// Each group, its own way. The drawings spell the names out in pieces, so a
// group renamed in Orbit's data (../orbit/data.ts) is drawn here again.
const LOOKS: Record<(typeof ITSELF.groups)[number]["key"], () => ReactNode> = {
  book: () => (
    <span className={i.book}>
      <b className={i.bookTitle}>
        Over
        <br />
        due
      </b>
      <span className={i.bookSub}>Book Club</span>
      <span className={i.stamp}>
        Due
        <br />
        Thu
      </span>
    </span>
  ),
  choir: () => (
    <span className={i.choir}>
      <span className={i.staff}>
        <i style={{ "--n": 0, "--at": 3 } as CSSProperties} />
        <i style={{ "--n": 1, "--at": 1.5 } as CSSProperties} />
        <i style={{ "--n": 2, "--at": 2.5 } as CSSProperties} />
        <i style={{ "--n": 3, "--at": 0.5 } as CSSProperties} />
      </span>
      <span className={i.choirSub}>Tuesday night</span>
      <b className={i.choirTitle}>Choir</b>
    </span>
  ),
  game: () => (
    <span className={i.game}>
      <span className={i.cardBack} />
      <span className={i.cardFace}>
        <span className={i.pip}>
          S<i />
        </span>
        <span className={i.gameName}>
          <small>Sam's</small>
          <b>Game</b>
          <b>Night</b>
        </span>
        <span className={`${i.pip} ${i.turned}`}>
          S<i />
        </span>
      </span>
    </span>
  ),
  run: () => (
    <span className={i.bib}>
      <span className={i.bibTop}>Austin Run Club</span>
      <b className={i.bibNo}>38</b>
      <span className={i.bibFoot}>Saturdays, 7 am</span>
      <i className={i.pin} data-at="tl" />
      <i className={i.pin} data-at="tr" />
      <i className={i.pin} data-at="bl" />
      <i className={i.pin} data-at="br" />
    </span>
  ),
  coffee: () => (
    <span className={i.match}>
      {/* A lit match: the stick and its head in ink, and the flame in
          the signal outlined in ink, since on the pink the signal alone is
          as light as the box and hardly shows. */}
      <svg className={i.flame} viewBox="0 0 22 80" aria-hidden="true">
        <path
          className={i.fire}
          d="M11 2C15.5 9 19.5 14 19 20.5 18.5 26.5 15.2 30 11 30S3.5 26.5 3 20.5C2.5 14 6.5 9 11 2Z"
        />
        <path
          className={i.core}
          d="M11 12.5C13.3 16 14.6 18.6 14.3 21.4 14 24 12.7 25.6 11 25.6S8 24 7.7 21.4C7.4 18.6 8.7 16 11 12.5Z"
        />
        <rect className={i.stick} x="9.4" y="30" width="3.2" height="50" />
        <ellipse className={i.stick} cx="11" cy="29" rx="4.6" ry="5.4" />
      </svg>
      <span className={i.matchName}>
        <b>Matchbox</b>
        <span>Coffee</span>
      </span>
      <span className={i.strike} />
    </span>
  ),
  tenants: () => (
    <span className={i.sign}>
      <span className={i.board}>
        <span className={i.signSub}>Maple Ave</span>
        <b className={i.signTitle}>Tenants</b>
        <span className={i.signFoot}>We meet Mondays</span>
      </span>
      <span className={i.legs} />
    </span>
  ),
};

function Open() {
  return (
    <div className={i.open} aria-hidden="true">
      <ul className={i.cells}>
        {ROWS.map((g) => (
          <li key={g.key} className={`${i.cell} ${i.out}`} data-look={g.key}>
            <span className={i.thing}>{LOOKS[g.key]()}</span>
            <span className={i.place}>{g.place}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Itself({ next }: { next: string }) {
  const [x, setX] = useState(START);
  const frame = useRef<HTMLDivElement>(null);
  // Once the reader has taken hold of the line, it's theirs: the sweep
  // doesn't come, or stops where it is.
  const held = useRef(false);

  useEffect(() => {
    const el = frame.current;
    if (!el || prefersReducedMotion()) return;
    // Already in view, as after a reload part way down, it stays at the
    // middle.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.75) return;
    setX(FROM);
    let raf = 0;
    let wait = 0;
    // Given more than one change at a time, the last is the latest.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry?.isIntersecting || entry.intersectionRatio < 0.6) return;
        io.disconnect();
        wait = window.setTimeout(() => {
          const t0 = performance.now();
          const run = (t: number) => {
            if (held.current) return;
            const p = Math.min(1, (t - t0) / SWEEP);
            setX(FROM + (START - FROM) * easeInOut(p));
            if (p < 1) raf = requestAnimationFrame(run);
          };
          raf = requestAnimationFrame(run);
        }, WAIT);
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
  }, []);

  const setFrom = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  // A mouse can take hold anywhere on the picture. On a touch screen only the
  // handle drags, so the page still scrolls.
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (e.pointerType !== "mouse" && !(e.target as Element).closest("[data-handle]")) return;
    e.preventDefault();
    held.current = true;
    setFrom(e.clientX);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) setFrom(ev.clientX);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 5;
    const to: Record<string, number> = {
      ArrowLeft: x - step,
      ArrowDown: x - step,
      ArrowRight: x + step,
      ArrowUp: x + step,
      PageDown: x - 20,
      PageUp: x + 20,
      Home: 0,
      End: 100,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    held.current = true;
    setX(Math.min(100, Math.max(0, to[e.key])));
  };

  const shown = Math.round(x);

  return (
    <section id="lo-itself" className={i.itself} aria-labelledby="lo-itself-h">
      <h2 id="lo-itself-h" className={i.title}>
        <span className={i.flat}>{ITSELF.flat}</span> <span className={i.loud}>{ITSELF.loud}</span>
      </h2>
      <p className={bo.srOnly}>{SAYS}</p>
      <div
        ref={frame}
        className={i.frame}
        style={{ "--x": `${x}%` } as CSSProperties}
        onPointerDown={onPointerDown}
      >
        <Open />
        <Corp />
        <div
          className={i.handle}
          role="slider"
          tabIndex={0}
          data-handle=""
          aria-label="How much of FriendCorp's app to show over the open network"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-valuetext={`${shown} percent FriendCorp's app, ${100 - shown} percent open network`}
          onKeyDown={onKeyDown}
        >
          <span className={i.knob}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M5.5 4 1.5 8l4 4M10.5 4l4 4-4 4" fill="none" stroke="currentColor" />
            </svg>
          </span>
        </div>
      </div>
      <div className={i.foot}>
        <p className={i.note}>{ITSELF.note}</p>
        <Onward to={next} className={i.onward} />
      </div>
    </section>
  );
}
