"use client";

// Where the page opens: the group the way most groups live today, inside one
// company's app. A grey frame, the group's badge locked in a cage, three
// limits and the way out. "Take the group outside" brings the walls down.

import { useEffect, useRef } from "react";
import { Icon } from "./art";
import { Badge } from "./chrome";
import c from "./chrome.module.css";
import f from "./friendcorp.module.css";
import { STEPS, type Step } from "./guide";
import { GROUP } from "./store";

export type WallPhase = "shown" | "breaking" | "closing";

export function FriendCorp({
  phase,
  onOutside,
  step,
}: {
  phase: WallPhase;
  onOutside: () => void;
  step: Step | null;
}) {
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
          {step && (
            <div className={f.guide} aria-live="polite">
              <p className={c.guideLine} data-kind="step">
                {step.n > 0 && (
                  <span className={c.guideNum}>
                    <span className={c.sr}>Step </span>
                    {step.n}
                    <span aria-hidden="true">/</span>
                    <span className={c.sr}> of </span>
                    {STEPS}
                  </span>
                )}
                <span>{step.text}</span>
              </p>
            </div>
          )}
          <button ref={cta} type="button" className={f.cta} onClick={onOutside}>
            Take the group outside
            <Icon name="arrow" size={20} />
          </button>
        </section>
      </div>
    </div>
  );
}
