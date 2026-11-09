"use client";

// Where the page opens: the group the way most groups live today, inside one
// company's app. A grey frame, the group's badge locked in a cage, three
// limits and the way out. "Take the group outside" brings the walls down; on
// a phone it waits low on the screen, within thumb reach.

import { useEffect, useRef } from "react";
import { Icon } from "./art";
import { Badge } from "./chrome";
import f from "./friendcorp.module.css";
import { GROUP } from "./store";

export type WallPhase = "shown" | "breaking" | "closing";

export function FriendCorp({ phase, onOutside }: { phase: WallPhase; onOutside: () => void }) {
  const cta = useRef<HTMLButtonElement>(null);

  // Coming back in to compare, the way out gets focus. Not on first load.
  const seen = useRef(false);
  useEffect(() => {
    if (phase === "shown" && seen.current) cta.current?.focus({ preventScroll: true });
    seen.current = true;
  }, [phase]);

  return (
    <div className={f.root} data-phase={phase} inert={phase === "breaking"}>
      <div className={f.backdrop} aria-hidden="true" />
      <div className={f.burst} aria-hidden="true" />

      <div className={`${f.panel} ${f.top}`} aria-hidden="true">
        <span className={f.logo}>
          <span className={f.logoMark}>fc</span>
          FriendCorp
        </span>
        <span className={f.search}>Search FriendCorp</span>
        <span className={f.avatar} />
      </div>

      <div className={f.center}>
        <section className={`${f.panel} ${f.card}`} aria-label={`${GROUP.name} on FriendCorp`}>
          <div className={f.cover}>
            <div className={f.frame}>
              <span className={f.frameTag}>
                <Icon name="lock" size={12} />
                Locked inside FriendCorp
              </span>
              {phase !== "breaking" && <Badge mode="walled" />}
            </div>
          </div>
          <ul className={f.limits}>
            <li>
              <Icon name="lock" size={15} />
              Other apps can't reach it
            </li>
            <li>
              <Icon name="lock" size={15} />
              No way to export it
            </li>
            <li>
              <Icon name="lock" size={15} />
              If FriendCorp shuts it, it's gone
            </li>
          </ul>
        </section>

        <section className={`${f.panel} ${f.pitch}`}>
          <h2 className={f.headline}>Most groups live inside someone else's app.</h2>
          <button ref={cta} type="button" className={f.cta} onClick={onOutside}>
            Take the group outside
            <Icon name="arrow" size={20} />
          </button>
        </section>
      </div>
    </div>
  );
}
