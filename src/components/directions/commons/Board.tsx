"use client";

import {
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./board.module.css";

// A board is a wall with things pinned to it. Everything on it can be picked
// up and moved: with a mouse right away, on a phone by holding it for a
// moment or by grabbing its pin or tape, and from the keyboard with the
// arrow keys. On a wide board things hang where they're put, in board units,
// so the arrangement scales. On a phone they hang one under another, each a
// little offset and tilted, and each can hang larger than it does on a wide
// board so its type stays readable.

interface BoardContext {
  reset: number;
  moved: () => void;
}

const Ctx = createContext<BoardContext>({ reset: 0, moved: () => {} });

// Shared by every board on the page, so whatever was touched last is on top.
let topZ = 50;

export function Board({
  id,
  label,
  height,
  className,
  children,
  brand,
  nav,
}: {
  id?: string;
  label: string;
  /** Frame height in board units: 144 units across on wide screens. */
  height: number;
  className?: string;
  children: ReactNode;
  brand?: ReactNode;
  nav?: ReactNode;
}) {
  const [reset, setReset] = useState(0);
  const [dirty, setDirty] = useState(false);
  const moved = useCallback(() => setDirty(true), []);
  const value = useMemo(() => ({ reset, moved }), [reset, moved]);

  return (
    <section
      id={id}
      className={`${s.board} ${className ?? ""}`}
      aria-label={label}
      data-board=""
      style={{ "--h": height } as CSSProperties}
    >
      {brand || nav ? (
        <div className={s.bar}>
          {brand}
          {nav}
        </div>
      ) : null}
      <div className={s.frame}>
        <Ctx.Provider value={value}>{children}</Ctx.Provider>
      </div>
      {/* Stays at the foot of the screen while the board is in view, so the
          way to undo is always within reach of a thumb. */}
      <div className={s.dock}>
        <button
          type="button"
          className={s.reset}
          data-show={dirty ? "" : undefined}
          tabIndex={dirty ? 0 : -1}
          aria-hidden={!dirty}
          onClick={() => {
            setReset((r) => r + 1);
            setDirty(false);
          }}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" />
          </svg>
          Put it all back
        </button>
      </div>
    </section>
  );
}

type Spot = readonly [x: number, y: number, rotate: number];

export function Item({
  at,
  phone,
  over = false,
  w,
  mw = w,
  i = 0,
  label,
  className,
  children,
}: {
  /** Where it hangs on a wide board: x, y in units, and its tilt in degrees. */
  at: Spot;
  /**
   * Where it hangs on a phone: its left edge and the gap above it in phone
   * units (56 across), and its tilt. Null leaves it off the phone board.
   */
  phone: Spot | null;
  /** On a phone, hang it over the stack at phone x, y from the top instead. */
  over?: boolean;
  /** Width in board units. Everything inside is drawn to this width. */
  w: number;
  /** Width on a phone, in phone board units. Defaults to w. */
  mw?: number;
  /** Order it gets pinned up in, for the entrance. */
  i?: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const lifted = useRef(false);
  const swallowClick = useRef(false);
  const { reset, moved } = useContext(Ctx);

  const paint = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--dx", pos.current.x.toFixed(3));
    el.style.setProperty("--dy", pos.current.y.toFixed(3));
  }, []);

  useEffect(() => {
    if (reset === 0) return;
    pos.current = { x: 0, y: 0 };
    paint();
  }, [reset, paint]);

  // Once something is lifted on a touch screen, the finger moves it instead
  // of scrolling the page. This needs a listener that isn't passive.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hold = (e: TouchEvent) => {
      if (lifted.current && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", hold, { passive: false });
    return () => el.removeEventListener("touchmove", hold);
  }, []);

  const bounds = (el: HTMLElement) => {
    const board = el.closest("[data-board]")?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const pad = 28;
    return {
      unit: el.offsetWidth / w,
      minX: board ? board.left + pad - cx : -Infinity,
      maxX: board ? board.right - pad - cx : Infinity,
      minY: board ? board.top + pad - cy : -Infinity,
      maxY: board ? board.bottom - pad - cy : Infinity,
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    const touch = e.pointerType === "touch";
    const onHandle = (e.target as Element).closest("[data-handle]") !== null;
    const b = bounds(el);
    const start = { px: e.clientX, py: e.clientY, x: pos.current.x, y: pos.current.y };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let up = false;
    let timer = 0;
    let lastX = e.clientX;
    let lastT = e.timeStamp;
    let tilt = 0;
    swallowClick.current = false;

    const lift = () => {
      if (up) return;
      lifted.current = true;
      el.dataset.lifted = "";
      el.style.zIndex = String(++topZ);
      if (touch) {
        swallowClick.current = true;
        navigator.vibrate?.(8);
      }
    };

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const ddx = ev.clientX - start.px;
      const ddy = ev.clientY - start.py;
      if (!lifted.current) {
        if (touch) {
          // Moving before the hold is up means the person is scrolling.
          if (Math.hypot(ddx, ddy) > 10) finish();
          return;
        }
        if (Math.hypot(ddx, ddy) < 4) return;
        lift();
      }
      swallowClick.current = true;
      const cx = Math.min(b.maxX, Math.max(b.minX, ddx));
      const cy = Math.min(b.maxY, Math.max(b.minY, ddy));
      pos.current = { x: start.x + cx / b.unit, y: start.y + cy / b.unit };
      paint();
      if (!still) {
        const dt = Math.max(8, ev.timeStamp - lastT);
        const v = (ev.clientX - lastX) / dt;
        tilt = tilt * 0.75 + Math.max(-9, Math.min(9, v * 7)) * 0.25;
        el.style.setProperty("--tilt", `${tilt.toFixed(2)}deg`);
      }
      lastX = ev.clientX;
      lastT = ev.timeStamp;
    };

    const finish = () => {
      up = true;
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      if (lifted.current) {
        lifted.current = false;
        delete el.dataset.lifted;
        el.style.setProperty("--tilt", "0deg");
        if (pos.current.x !== start.x || pos.current.y !== start.y) moved();
      }
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    if (touch) {
      if (onHandle) lift();
      else timer = window.setTimeout(lift, 280);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 6 : 1.5;
    const d = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    const el = ref.current;
    if (!d || !el) return;
    e.preventDefault();
    const b = bounds(el);
    const nx = Math.min(b.maxX / b.unit, Math.max(b.minX / b.unit, d[0]));
    const ny = Math.min(b.maxY / b.unit, Math.max(b.minY / b.unit, d[1]));
    pos.current = { x: pos.current.x + nx, y: pos.current.y + ny };
    el.style.zIndex = String(++topZ);
    paint();
    moved();
  };

  const style = {
    "--x": at[0],
    "--y": at[1],
    "--r": at[2],
    "--mx": phone?.[0] ?? 0,
    "--my": phone?.[1] ?? 0,
    "--mr": phone?.[2] ?? 0,
    "--w": w,
    "--mw": mw,
    "--i": i,
  } as CSSProperties;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pointer dragging; the grip button below is the keyboard way to move it
    <div
      ref={ref}
      className={`${s.item} ${className ?? ""}`}
      style={style}
      data-phone={phone ? (over ? "over" : undefined) : "off"}
      onPointerDown={onPointerDown}
      onClickCapture={(e) => {
        if (swallowClick.current) {
          e.preventDefault();
          e.stopPropagation();
          swallowClick.current = false;
        }
      }}
      onContextMenu={(e) => {
        if (lifted.current) e.preventDefault();
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      <button
        type="button"
        className={s.grip}
        aria-label={`Move ${label}`}
        aria-describedby="commons-move-help"
        onKeyDown={onKeyDown}
      >
        Move with arrow keys
      </button>
      {children}
    </div>
  );
}

export function MoveHelp() {
  return (
    <p id="commons-move-help" className={s.help}>
      Arrow keys move it. Hold Shift to move it further.
    </p>
  );
}

/** A pushpin. On a phone it is also a handle you can drag by straight away. */
export function Pin({ color = "pink", style }: { color?: string; style?: CSSProperties }) {
  return (
    <span
      className={s.pin}
      data-handle=""
      style={{ "--pin": `var(--${color})`, ...style } as CSSProperties}
    />
  );
}

/** A strip of tape, also a handle. */
export function Tape({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={`${s.tape} ${className ?? ""}`} data-handle="" style={style} />;
}

/** Something painted or written on the wall itself: it stays where it is. */
export function Spot({
  at,
  phone,
  className,
  children,
}: {
  at: readonly [x: number, y: number];
  /** On a phone: its left edge and the gap above it. */
  phone: readonly [x: number, y: number];
  className?: string;
  children: ReactNode;
}) {
  const style = { "--x": at[0], "--y": at[1], "--mx": phone[0], "--my": phone[1] } as CSSProperties;
  return (
    <div className={`${s.spot} ${className ?? ""}`} style={style}>
      {children}
    </div>
  );
}
