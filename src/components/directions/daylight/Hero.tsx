"use client";

import Link from "next/link";
import { useRef } from "react";
import { Hillside } from "../hillside/Hillside";
import { BooksApp, ChatApp, EventsApp, PhotosApp } from "./apps";
import h from "./hero.module.css";
import { Handle, Icon, Mark } from "./parts";
import { useCompare } from "./useCompare";

// The opening: one picture, cut by a line you can drag. Left of the line is
// indoors: a dim room, and the group as one grey entry inside FriendCorp, a
// made-up platform. Right of it is outside: the hillside under open sky, and
// the same group in four apps at once. The title is set once and lit twice,
// so the line passes through it: it rests in the gap before "free.", which
// is the first word in daylight. Copy is draft.

const APPS = [
  { key: "photos", label: "In a photos app", View: PhotosApp },
  { key: "books", label: "In a books app", View: BooksApp },
  { key: "chat", label: "In a chat app", View: ChatApp },
  { key: "events", label: "In an events app", View: EventsApp },
];

const LOCKS = [
  "Other apps can't reach it",
  "No way to export it",
  "If FriendCorp closes it, it's gone",
];

// The title and the words beside it. They're set twice, once in each light,
// in the same place; only the one outdoors is read out or can be clicked.
function Copy({
  real = false,
  setRef,
  freeRef,
}: {
  real?: boolean;
  setRef?: React.Ref<HTMLSpanElement>;
  freeRef?: React.Ref<HTMLSpanElement>;
}) {
  const Title = real ? "h1" : "p";
  return (
    <div className={h.copy}>
      <Title className={h.title} id={real ? "dl-title" : undefined}>
        <span className={h.row}>Groups</span>{" "}
        <span className={h.row}>
          <span ref={setRef}>set</span> <span ref={freeRef}>free.</span>
        </span>
      </Title>
      <div className={h.side}>
        <p className={h.lede}>
          Atmospheric Groups is a proposed standard for groups on atproto. A group gets an account
          of its own, so its members, roles and rules go with it into any app that supports the
          standard.
        </p>
        <p className={h.go}>
          {real ? (
            <>
              <Link href="/docs/" className={h.cta}>
                Read the standard
                <Icon name="arrow" size={18} />
              </Link>
              <a href="#dl-next" className={h.more}>
                See who it&apos;s for
              </a>
            </>
          ) : (
            <>
              <span className={h.cta}>
                Read the standard
                <Icon name="arrow" size={18} />
              </span>
              <span className={h.more}>See who it&apos;s for</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

// FriendCorp's page for the group: one template, in grey, and locked.
function Corp() {
  return (
    <div className={h.corp}>
      <div className={h.corpBar}>
        <span className={h.corpLogo}>
          <i />
          <i />
        </span>
        <b>FriendCorp</b>
        <span className={h.corpSearch}>
          <Icon name="search" size="1.1em" />
          Search FriendCorp
        </span>
        <span className={h.corpNav}>
          <span>Home</span>
          <span data-on="">Groups</span>
          <span>Messages</span>
          <span>Shop</span>
        </span>
      </div>
      <div className={h.corpBody}>
        <div className={h.corpGroup}>
          <div className={h.corpCover}>
            <Icon name="lock" size="1.5em" />
          </div>
          <div className={h.corpWho}>
            <Mark grey className={h.corpMark} />
            <span>
              <b>Overdue Book Cl…</b>
              <small>Group · 214 members</small>
            </span>
          </div>
          <ul className={h.corpLocks}>
            {LOCKS.map((l) => (
              <li key={l}>
                <Icon name="lock" size="1.05em" />
                {l}
              </li>
            ))}
          </ul>
        </div>
        <div className={h.corpFeed}>
          {["a", "b", "c"].map((k) => (
            <div key={k} className={h.corpPost} data-ad={k === "b" || undefined}>
              <span className={h.corpPostHead}>
                <i />
                <span>{k === "b" ? "Sponsored" : "Suggested for you"}</span>
              </span>
              <span className={h.corpPic} />
            </div>
          ))}
        </div>
        <div className={h.corpRail}>
          <b>Groups you may like</b>
          {["a", "b", "c", "d", "e"].map((k) => (
            <span key={k} className={h.corpSuggest}>
              <i />
              <span>
                <u />
                <u />
              </span>
              <em>Join</em>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const setWord = useRef<HTMLSpanElement>(null);
  const freeWord = useRef<HTMLSpanElement>(null);

  const compare = useCompare({
    // The line rests in the gap between "set" and "free.".
    rest: (el) => {
      const frame = el.getBoundingClientRect();
      const a = setWord.current?.getBoundingClientRect();
      const b = freeWord.current?.getBoundingClientRect();
      if (!frame.width || !a || !b || b.left < a.right) return null;
      return (((a.right + b.left) / 2 - frame.left) / frame.width) * 100;
    },
    lean: 9,
    say: (x) => `${x} percent indoors`,
  });

  return (
    <section aria-labelledby="dl-title">
      <div ref={compare.frame} className={h.hero} onPointerDown={compare.onPointerDown}>
        <div className={`${h.layer} ${h.out}`}>
          <Hillside className={h.hill} />
          <Copy real setRef={setWord} freeRef={freeWord} />
          <p className={h.sr}>
            The same book club, shown twice. Left of the line it is indoors, inside FriendCorp, a
            made-up platform: one grey entry that other apps can&apos;t reach. Right of the line it
            is outside under an open sky, in a photos app, a books app, a chat app and an events app
            at once.
          </p>
          <div className={h.scene} aria-hidden="true">
            {APPS.map(({ key, label, View }) => (
              <figure key={key} className={h.app} data-app={key}>
                <View />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className={`${h.layer} ${h.in}`} aria-hidden="true">
          <Copy />
          <div className={h.scene}>
            <Corp />
          </div>
          <span className={h.spill} />
        </div>

        <Handle
          compare={compare}
          start={36}
          label="Move the line between the group indoors and the group outside"
        />

        <header className={h.nav}>
          <Link href="/directions/daylight/" className={h.brand}>
            <span className={h.sun} aria-hidden="true" />
            Atmospheric Groups
          </Link>
          <nav aria-label="The standard">
            <Link href="/docs/">Docs</Link>
            <Link href="/reference/lexicons/">Lexicons</Link>
          </nav>
        </header>
      </div>
    </section>
  );
}
