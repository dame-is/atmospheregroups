"use client";

import { useState } from "react";
import { AUDIENCES } from "@/content/audiences";
import c from "./cards.module.css";
import { Avatar, Dot, Icon, Photo, SkyArt } from "./parts";
import { APPS, type AppId, type Card, PEOPLE } from "./script";

// What members share in the thread. After the move, each card says which app
// it came from: the same group, seen through different apps.

function From({ app }: { app: AppId }) {
  const a = APPS[app];
  return (
    <p className={c.from}>
      <span className={c.glyph} style={{ background: a.color }} aria-hidden="true">
        {a.glyph}
      </span>
      <span>
        {a.kind} <span className={c.fromApp}>from {a.name}</span>
      </span>
    </p>
  );
}

function LinkCard() {
  return (
    <a className={`${c.card} ${c.link}`} href="/docs/">
      <SkyArt className={c.linkArt} />
      <span className={c.linkBody}>
        <span className={c.domain}>atmosphericgroups.org</span>
        <span className={c.title}>Atmospheric Groups</span>
        <span className={c.desc}>
          A proposed standard that gives a group its own account on the open network, with its
          members and roles. Any app can work with the group.
        </span>
      </span>
    </a>
  );
}

const GOING = [PEOPLE.maya, PEOPLE.priya, PEOPLE.june, PEOPLE.lena];

function EventCard() {
  const [going, setGoing] = useState(false);
  return (
    <div className={c.card}>
      <From app="almanac" />
      <div className={c.event}>
        <p className={c.date}>
          <span className={c.vh}>Thursday 12 November</span>
          <span aria-hidden="true">Nov</span>
          <strong aria-hidden="true">12</strong>
          <span aria-hidden="true">Thu</span>
        </p>
        <div>
          <p className={c.title}>The Overstory, part one</p>
          <p className={c.detail}>
            <Icon name="calendar" /> 7:00 PM
          </p>
          <p className={c.detail}>
            <Icon name="place" /> Oak Hill Library, Room 2
          </p>
        </div>
      </div>
      <div className={c.eventFoot}>
        <span className={c.goingList}>
          <span className={c.stack}>
            {GOING.map((p) => (
              <Avatar key={p.name} person={p} className={c.mini} />
            ))}
            {going && <Avatar person={PEOPLE.you} className={`${c.mini} ${c.pop}`} />}
          </span>
          <span className={c.count}>{going ? 24 : 23} going</span>
        </span>
        <button
          type="button"
          className={c.rsvp}
          aria-pressed={going}
          onClick={() => setGoing((g) => !g)}
        >
          {going ? (
            <>
              <Icon name="check" /> Going
            </>
          ) : (
            "Going?"
          )}
        </button>
      </div>
    </div>
  );
}

function PhotosCard() {
  return (
    <div className={`${c.card} ${c.photos}`}>
      <From app="shutterbox" />
      <div className={c.grid}>
        {[0, 2, 3].map((i) => (
          <span key={i} className={c.tile}>
            <Photo index={i} />
            {i === 3 && <span className={c.more}>+33</span>}
          </span>
        ))}
      </div>
      <p className={c.caption}>
        October meetup
        <Dot />
        36&nbsp;photos
      </p>
    </div>
  );
}

function StandardCard() {
  return (
    <div className={`${c.card} ${c.standard}`}>
      <p className={c.domain}>atmosphericgroups.org/docs</p>
      <p className={c.bigTitle}>
        <a href="/docs/" className={c.stretch}>
          Read the standard
        </a>
      </p>
      <p className={c.desc}>
        How a group gets its own account, and how apps work with its members, roles and spaces.
      </p>
      <p className={c.standardFoot}>
        <span className={c.go}>
          Open the docs <Icon name="arrow" />
        </span>
        <a href="/reference/lexicons/" className={c.quiet}>
          Lexicons: org.atmosphericgroups.*
        </a>
      </p>
    </div>
  );
}

// The three audience pages, as links Lena shares at the end: each one's name
// and its headline, from the same data the pages read.
function DoorsCard() {
  return (
    <div className={`${c.card} ${c.doors}`}>
      <p className={c.domain}>atmosphericgroups.org</p>
      <ul className={c.doorList}>
        {AUDIENCES.map((a) => (
          <li key={a.slug}>
            <a className={c.door} href={`/${a.slug}/`}>
              <span className={c.doorText}>
                <span className={c.title}>{a.door.title}</span>
                <span className={c.desc}>{a.hero.title}</span>
              </span>
              <Icon name="arrow" className={c.doorArrow} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CardFor({ card }: { card: Card }) {
  switch (card) {
    case "link":
      return <LinkCard />;
    case "event":
      return <EventCard />;
    case "photos":
      return <PhotosCard />;
    case "standard":
      return <StandardCard />;
    case "doors":
      return <DoorsCard />;
  }
}
