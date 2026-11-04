"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { RunSticker, SealArt } from "./art";
import c from "./contrast.module.css";

// The same six groups, twice: squeezed into FriendCorp's one template on the
// left, and out on the open web on the right, each looking like itself. Drag
// the line to compare.

const GROUPS = [
  { key: "book", name: "Riverside Book Club", count: "214 members" },
  { key: "rescue", name: "Harbor Wildlife Rescue", count: "52 members" },
  { key: "run", name: "Dawn Patrol Run Club", count: "38 members" },
  { key: "garden", name: "Maple Street Garden", count: "61 members" },
  { key: "choir", name: "Low Tide Choir", count: "27 members" },
  { key: "tools", name: "Northside Tool Library", count: "140 members" },
];

// FriendCorp cuts every name to fit its one card.
const squeeze = (name: string) => (name.length > 17 ? `${name.slice(0, 16).trimEnd()}…` : name);

function FriendCorp() {
  return (
    <div className={c.corp} aria-hidden="true">
      <div className={c.corpBar}>
        <span className={c.corpLogo}>
          <i />
          <i />
        </span>
        <b>FriendCorp</b>
        <span className={c.corpSearch}>Search FriendCorp</span>
        <span className={c.corpNav}>
          <span>Home</span>
          <span data-on="">Groups</span>
          <span>Messages</span>
        </span>
      </div>
      <p className={c.corpHead}>Your groups</p>
      <div className={c.grid}>
        {GROUPS.map((g) => (
          <div key={g.key} className={c.corpCard}>
            <div className={c.corpCover} />
            <div className={c.corpRow}>
              <span className={c.corpAvatar} />
              <span className={c.corpText}>
                <b>{squeeze(g.name)}</b>
                <span>Group · {g.count}</span>
              </span>
            </div>
            <span className={c.corpBtn}>View group</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function OpenBoard() {
  return (
    <div className={c.open} aria-hidden="true">
      <p className={c.openNote}>same six groups, out on the open web</p>
      <div className={c.grid}>
        <div className={c.cell}>
          <div className={c.miniFlyer}>
            <span className={c.miniDot} />
            <small>Riverside</small>
            <b>
              Book
              <br />
              Club
            </b>
            <span>Thursdays, 7 pm</span>
            <span className={c.miniTabs}>
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
        <div className={c.cell}>
          <div className={c.miniRescue}>
            <SealArt />
            <b>Volunteers wanted</b>
            <small>Harbor Wildlife Rescue</small>
          </div>
        </div>
        <div className={c.cell}>
          <div className={c.miniSticker}>
            <RunSticker id="cmn-ring-mini" />
          </div>
        </div>
        <div className={c.cell}>
          <div className={c.miniSeed}>
            <span className={c.seedWindow}>
              <svg viewBox="0 0 80 60" aria-hidden="true">
                <path d="M40 58 V30" />
                <path d="M40 34 C 26 34 18 24 18 12 C 32 12 40 20 40 34 Z" />
                <path d="M40 30 C 52 30 62 22 62 8 C 48 8 40 16 40 30 Z" />
              </svg>
            </span>
            <b>Maple Street Garden</b>
            <small>Plot sign-ups open</small>
          </div>
        </div>
        <div className={c.cell}>
          <div className={c.miniChoir}>
            <span className={c.staff} />
            <b>Low Tide Choir</b>
            <small>Sings Sundays by the water</small>
          </div>
        </div>
        <div className={c.cell}>
          <div className={c.miniTag}>
            <span className={c.tagHole} />
            <small>Northside</small>
            <b>Tool Library</b>
            <span>Borrow a drill. Bring it back.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Contrast() {
  const [x, setX] = useState(62);
  const frame = useRef<HTMLDivElement>(null);
  const shown = useRef(false);

  // A small nudge the first time it comes into view, to show the line moves.
  useEffect(() => {
    const el = frame.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || shown.current) return;
        shown.current = true;
        io.disconnect();
        const t0 = performance.now();
        const run = (t: number) => {
          const p = Math.min(1, (t - t0) / 1400);
          const e = 1 - (1 - p) ** 3;
          setX(62 + Math.sin(e * Math.PI) * 18 - e * 12);
          if (p < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const setFrom = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // On a touch screen only the handle drags, so the page still scrolls.
    if (e.pointerType === "touch" && !(e.target as Element).closest("[data-handle]")) return;
    shown.current = true;
    setFrom(e.clientX);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) setFrom(ev.clientX);
    };
    const up = () => {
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
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? x - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? x + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    shown.current = true;
    setX(Math.min(100, Math.max(0, next)));
  };

  return (
    <section className={c.section} aria-labelledby="commons-contrast">
      <h2 id="commons-contrast" className={c.title}>
        <span className={c.flat}>On FriendCorp, every group gets the same box.</span>
        <span className={c.loud}>
          <span className={c.w1}>Out here,</span> <span className={c.w2}>each one</span>{" "}
          <span className={c.w3}>looks like</span> <span className={c.w4}>itself.</span>
        </span>
      </h2>

      <p className={c.sr}>
        Six groups shown twice. Inside FriendCorp they are identical grey cards with their names cut
        short. On the open web each has its own flyer, poster, sticker or tag.
      </p>

      <div
        ref={frame}
        className={c.frame}
        style={{ "--x": `${x}%` } as CSSProperties}
        onPointerDown={onPointerDown}
      >
        <OpenBoard />
        <FriendCorp />
        <div
          className={c.handle}
          role="slider"
          tabIndex={0}
          data-handle=""
          aria-label="Compare FriendCorp with the open web"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(x)}
          aria-valuetext={`${Math.round(x)} percent FriendCorp`}
          onKeyDown={onKeyDown}
        >
          <span className={c.knob}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>
        <span className={c.tagLeft} aria-hidden="true">
          Compressed
        </span>
        <span className={c.tagRight} aria-hidden="true">
          Itself
        </span>
      </div>
    </section>
  );
}
