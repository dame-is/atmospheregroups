"use client";

// Where the page opens: the group the way most groups live today, inside one
// company's app. Grey walls, ads, limits, and the group's badge locked in a
// frame. "Take the group outside" brings the walls down.

import { useEffect, useRef } from "react";
import { Icon } from "./art";
import { Badge } from "./chrome";
import f from "./friendcorp.module.css";
import { memberTotal, useLive } from "./store";

export type WallPhase = "shown" | "breaking" | "closing";

export function FriendCorp({ phase, onOutside }: { phase: WallPhase; onOutside: () => void }) {
  const { state } = useLive();
  const cta = useRef<HTMLButtonElement>(null);
  const members = memberTotal(state);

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
        <span className={f.navIcons}>
          <i />
          <i />
          <i data-on="" />
          <i />
          <i />
        </span>
        <span className={f.me}>
          <span className={f.bell}>99+</span>
          <span className={f.avatar} />
        </span>
      </div>

      <aside className={`${f.panel} ${f.left}`} aria-hidden="true">
        <div className={f.ad}>
          <span className={f.adTag}>Sponsored</span>
          <span className={f.adImage} />
          <strong>Boost your group</strong>
          <span>Reach 10× more people for $4.99 a week.</span>
        </div>
        <ul className={f.shortcuts}>
          <li>Marketplace</li>
          <li>Memories</li>
          <li>Games</li>
          <li>FriendCorp Pay</li>
        </ul>
      </aside>

      <aside className={`${f.panel} ${f.right}`} aria-hidden="true">
        <div className={f.ad}>
          <span className={f.adTag}>Promoted</span>
          <strong>FriendCorp Premium</strong>
          <span>See who looked at your group this week.</span>
        </div>
        <div className={f.people}>
          <strong>People you may know</strong>
          <span>
            <i />
            Someone from work
          </span>
          <span>
            <i />A friend of a friend
          </span>
          <span>
            <i />
            Your old landlord
          </span>
        </div>
      </aside>

      <div className={f.center}>
        <section className={`${f.panel} ${f.card}`} aria-label="Riverside Book Club on FriendCorp">
          <div className={f.cover}>
            <span className={f.coverMeta}>Private group · Owned by FriendCorp</span>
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
              Other apps can't reach this group
            </li>
            <li>
              <Icon name="lock" size={15} />
              Export: none
            </li>
            <li>
              <Icon name="lock" size={15} />
              {members} members, reachable only here
            </li>
            <li>
              <Icon name="lock" size={15} />
              If FriendCorp shuts it down, it's gone
            </li>
          </ul>
        </section>

        <section className={`${f.panel} ${f.pitch}`}>
          <h2 className={f.headline}>Most groups live inside someone else's app.</h2>
          <p className={f.sub}>
            Riverside Book Club has {members} members and nine years of chat on FriendCorp.
            FriendCorp keeps all of it.
          </p>
          <button ref={cta} type="button" className={f.cta} onClick={onOutside}>
            Take the group outside
            <Icon name="arrow" size={20} />
          </button>
        </section>
      </div>
    </div>
  );
}
