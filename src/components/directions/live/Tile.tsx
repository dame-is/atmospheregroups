"use client";

// The frame every app sits in: its own header and look, a chip that says what
// just arrived from the group, a way to leave, and what's left when you do.

import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./bits";
import { APP, type AppId, hostOf, memberTotal, readingApps, roleCounts, useLive } from "./store";
import t from "./tile.module.css";

export function Tile({
  app,
  brand,
  className,
  children,
}: {
  app: AppId;
  brand: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const { state, dispatch } = useLive();
  const connected = state.apps[app];
  const sync = state.sync[app];
  const { phase } = state.move;
  const name = APP[app].name;
  const style = { "--d": sync?.origin ? "0ms" : "520ms" } as CSSProperties;

  return (
    <section
      className={`${t.tile} ${className ?? ""} ${connected ? "" : t.isLeft}`}
      data-tile={app}
      data-left={connected ? undefined : ""}
      aria-label={app === "host" ? "The group's home" : `${name}, an app showing the group`}
    >
      {connected ? (
        <div className={t.frame}>
          <header className={t.bar}>
            {brand}
            <span className={t.barEnd}>
              {sync && (
                <span
                  key={sync.key}
                  className={`${t.sync} ${sync.origin ? t.syncOrigin : ""}`}
                  style={style}
                >
                  <Icon name={sync.origin ? "check" : "arrow"} size={11} />
                  {sync.label}
                </span>
              )}
              {app !== "host" && (
                <button
                  type="button"
                  id={`leave-${app}`}
                  className={t.leave}
                  onClick={() => dispatch({ type: "leave", app })}
                  aria-label={`Leave ${name}`}
                >
                  <Icon name="exit" size={14} />
                  <span className={t.leaveText}>Leave app</span>
                </button>
              )}
            </span>
          </header>
          {phase === "moving" && <span className={t.transit} aria-hidden="true" />}
          <div className={t.body}>{children}</div>
          {phase === "done" && app !== "host" && <Confirm />}
        </div>
      ) : (
        <Ghost app={app} brand={brand} />
      )}
      {connected && sync && !sync.origin && (
        <span key={`r${sync.key}`} className={t.ring} style={style} aria-hidden="true" />
      )}
    </section>
  );
}

// After a move, each app says the people and their roles came along.
function Confirm() {
  const { state } = useLive();
  const { admins, moderators } = roleCounts(state);
  return (
    <p key={state.move.key} className={t.confirm}>
      <span className={t.confirmIcon}>
        <Icon name="check" size={13} />
      </span>
      <span>
        <strong>Same group on {hostOf(state.hostId).name}.</strong>{" "}
        <span className={t.confirmMeta}>
          {memberTotal(state)} members · {admins} admins · {moderators} mods
        </span>
      </span>
    </p>
  );
}

function Ghost({ app, brand }: { app: AppId; brand: ReactNode }) {
  const { state, dispatch } = useLive();
  const name = APP[app].name;
  const left = readingApps(state);
  return (
    <div className={t.ghost}>
      <span className={t.ghostBrand} aria-hidden="true">
        {brand}
      </span>
      <p className={t.ghostTitle}>You left {name}</p>
      <p className={t.ghostNote}>
        The group carries on in {left} other app{left === 1 ? "" : "s"}.
      </p>
      <button
        type="button"
        className={t.ghostButton}
        onClick={() => dispatch({ type: "return", app })}
      >
        <Icon name="in" size={14} />
        <span>
          Open <span className={t.ghostName}>{name} </span>again
        </span>
      </button>
    </div>
  );
}
