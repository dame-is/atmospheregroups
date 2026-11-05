"use client";

// The last world isn't an app. It's outside: open sky, a green field, and
// where to go next. The three audience doors read src/content/audiences.ts;
// the standard links go to the docs and the lexicons. Draft copy.

import Link from "next/link";
import { AUDIENCES } from "@/content/audiences";
import { AppIcon, Icon } from "./art";
import { LogList } from "./chrome";
import o from "./outside.module.css";
import { delay } from "./shared";
import { useLive } from "./store";
import w from "./world.module.css";

const RAYS = Array.from({ length: 23 }, (_, i) => -1100 + i * 172);

export function Outside({ onInside }: { onInside: () => void }) {
  const { state } = useLive();
  return (
    <div className={`${w.world} ${o.world}`}>
      <div className={`${w.bg} ${o.bg}`} aria-hidden="true">
        <svg
          aria-hidden="true"
          className={o.field}
          viewBox="0 0 1600 600"
          preserveAspectRatio="none"
        >
          {RAYS.map((x) => (
            <path key={x} d={`M800 0L${800 + (x - 800) * 1.6} 600`} />
          ))}
          {[18, 44, 80, 128, 192, 276, 384, 520].map((y) => (
            <path key={y} d={`M0 ${y}H1600`} />
          ))}
        </svg>
      </div>
      <div className={w.shell}>
        <div className={o.body}>
          <header className={o.top}>
            <p className={`${o.kicker} ${w.rise}`} style={delay(0.15)}>
              <AppIcon app="open" size={26} />
              Open Social
            </p>
            <h2 className={`${o.title} ${w.rise}`} style={delay(0.25)}>
              Five apps, one group. <em>None of them owned it.</em>
            </h2>
            <p className={`${o.lede} ${w.rise}`} style={delay(0.35)}>
              Open Social is a proposed standard for groups on atproto. The group gets its own
              account. Its members and roles live there, and any app can read them.
            </p>
            <p className={`${o.draft} ${w.rise}`} style={delay(0.4)}>
              Draft copy. The group, the apps and the hosts are made up.
            </p>
          </header>

          <section
            className={`${o.records} ${w.rise}`}
            style={delay(0.5)}
            aria-labelledby="outside-records"
          >
            <h3 id="outside-records" className={o.recordsHead}>
              What your visit wrote
              <span>{state.log.length ? `${state.log.length} entries` : ""}</span>
            </h3>
            {state.log.length ? (
              <LogList entries={state.log.slice(0, 3)} className={o.log} />
            ) : (
              <p className={o.empty}>
                Nothing yet. Invite someone or RSVP in one of the apps, then come back.
              </p>
            )}
          </section>

          <nav className={o.doors} aria-label="Who it's for">
            {AUDIENCES.map((a, i) => (
              <Link
                key={a.slug}
                href={`/for/${a.slug}/`}
                className={`${o.door} ${w.rise}`}
                style={delay(0.45 + i * 0.08)}
                data-tone={a.tone}
              >
                <span className={o.doorTitle}>{a.door.title}</span>
                <span className={o.doorText}>{a.door.text}</span>
                <span className={o.doorGo}>
                  {a.slug === "builders" ? "Build with it" : "See how it works"}
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </nav>

          <div className={`${o.lower} ${w.rise}`} style={delay(0.7)}>
            <nav className={o.standard} aria-label="The standard">
              <p className={o.lowerHead}>The standard</p>
              <Link href="/docs/">
                Read the docs
                <Icon name="arrow" size={20} />
              </Link>
              <Link href="/reference/lexicons/">
                Browse the lexicons
                <Icon name="arrow" size={20} />
              </Link>
            </nav>
            <button type="button" className={o.compare} onClick={onInside}>
              <Icon name="lock" size={14} />
              See it inside FriendCorp again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
