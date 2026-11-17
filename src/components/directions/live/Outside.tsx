"use client";

// The last world isn't an app. It's outside: a green hill under open sky (the
// 3D hillside, ../hillside), the group's avatar up in the sky, and where to go
// next. The three audience doors read src/content/audiences.ts; the standard
// links go to the docs and the lexicons. What the visit wrote is in the
// badge's sheet. Draft copy.

import Link from "next/link";
import { AUDIENCES } from "@/content/audiences";
import { Hillside } from "../hillside/Hillside";
import { Icon } from "./art";
import { GroupAvatar } from "./avatar";
import o from "./outside.module.css";
import { delay } from "./shared";
import w from "./world.module.css";

export function Outside({ onInside }: { onInside: () => void }) {
  return (
    <div className={`${w.world} ${o.world}`}>
      <div className={w.bg}>
        <Hillside intro />
        <div className={o.shade} />
      </div>
      <div className={w.shell}>
        <div className={o.body}>
          <header className={o.top}>
            <h2 className={`${o.title} ${w.rise}`} style={delay(0.25)}>
              The group is free to go <em>wherever its people are.</em>
            </h2>
            <p className={`${o.lede} ${w.rise}`} style={delay(0.35)}>
              Atmospheric Groups is a proposed standard for groups on atproto. The group gets its
              own account. Its members and roles live there, and any app that supports the standard
              can read them.
            </p>
            <p className={`${o.draft} ${w.rise}`} style={delay(0.4)}>
              Draft copy. The group, the apps and the hosts are made up.
            </p>
          </header>
          <GroupAvatar size="clamp(104px, 9vw, 148px)" crop="circle" className={o.avatar} />

          <nav className={o.doors} aria-label="Who it's for">
            {AUDIENCES.map((a, i) => (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                className={`${o.door} ${w.rise}`}
                style={delay(0.45 + i * 0.08)}
                data-tone={a.tone}
              >
                <span className={o.doorTitle}>{a.door.title}</span>
                <span className={o.doorText}>{a.door.text}</span>
                <span className={o.doorGo}>
                  {a.slug === "makers" ? "Build with it" : "See how it works"}
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </nav>

          <div className={`${o.lower} ${w.rise}`} style={delay(0.7)}>
            <nav className={o.standard} aria-label="The standard">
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
              <Icon name="lock" size={13} />
              See it inside FriendCorp again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
