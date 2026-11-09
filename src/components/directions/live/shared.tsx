"use client";

// The parts every app world shares: its own top bar (wordmark, the app's
// usual nav and search, and a quiet way to leave) and the goodbye it shows
// once you've left. Each world styles them in its own look. The nav and the
// search are there to make the app look like the app it stands in for; only
// Leave does anything.

import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./art";
import { APPS, type AppId, GROUP, memberTotal, useLive, WORLD } from "./store";
import w from "./world.module.css";

// A stagger for things that rise in when a world appears.
export function delay(seconds: number) {
  return { "--d": `${seconds}s` } as CSSProperties;
}

export function Head({
  app,
  brand,
  nav,
  search,
  leaveClass,
}: {
  app: AppId;
  brand: ReactNode;
  // The app's own sections, the first one current.
  nav?: string[];
  search?: string;
  leaveClass?: string;
}) {
  const { state, dispatch } = useLive();
  return (
    <header className={w.head}>
      <div className={w.brand}>{brand}</div>
      {nav && (
        <div className={w.nav} aria-hidden="true">
          {nav.map((n, i) => (
            <span key={n} data-on={i === 0 || undefined}>
              {n}
            </span>
          ))}
        </div>
      )}
      <div className={w.tools}>
        {search && (
          <span className={w.search} aria-hidden="true">
            <Icon name="search" size={15} />
            {search}
          </span>
        )}
        {!state.left[app] && (
          <button
            type="button"
            className={`${w.leave} ${leaveClass ?? ""}`}
            onClick={() => dispatch({ type: "leave", app })}
          >
            <Icon name="exit" size={14} />
            Leave {WORLD[app].name}
          </button>
        )}
      </div>
    </header>
  );
}

function list(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function Gone({
  app,
  className,
  buttonClass,
}: {
  app: AppId;
  className?: string;
  buttonClass?: string;
}) {
  const { state, dispatch } = useLive();
  const name = WORLD[app].name;
  const others = APPS.filter((a) => a !== app && !state.left[a]).map((a) => WORLD[a].name);
  return (
    <div className={`${w.gone} ${className ?? ""}`}>
      <h2 className={w.goneTitle}>You left {name}. Nothing happened to the group.</h2>
      <p className={w.goneText}>
        {GROUP.name} is still {memberTotal(state)} members with the same roles, in its own account.{" "}
        {others.length
          ? `It carries on in ${list(others)}.`
          : "You've left every app, and the group is still all there."}
      </p>
      <button
        type="button"
        className={`${w.goneButton} ${buttonClass ?? ""}`}
        onClick={() => dispatch({ type: "return", app })}
      >
        Rejoin {name}
      </button>
    </div>
  );
}
