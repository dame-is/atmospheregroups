"use client";

// The parts every app world shares: its own header (wordmark and a quiet way
// to leave) and the goodbye it shows once you've left. Each world styles them
// in its own look.

import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./art";
import { APPS, type AppId, memberTotal, useLive, WORLD } from "./store";
import w from "./world.module.css";

// A stagger for things that rise in when a world appears.
export function delay(seconds: number) {
  return { "--d": `${seconds}s` } as CSSProperties;
}

export function Head({
  app,
  brand,
  leaveClass,
}: {
  app: AppId;
  brand: ReactNode;
  leaveClass?: string;
}) {
  const { state, dispatch } = useLive();
  return (
    <header className={w.head}>
      <div className={w.brand}>{brand}</div>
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
      <p className={w.goneKicker}>You left {name}</p>
      <h2 className={w.goneTitle}>{name} says goodbye. The group doesn't.</h2>
      <p className={w.goneText}>
        Riverside Book Club is still {memberTotal(state)} members with the same roles, in its own
        account.{" "}
        {others.length
          ? `It carries on in ${list(others)}.`
          : "Every app is gone and the group is still all there."}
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
