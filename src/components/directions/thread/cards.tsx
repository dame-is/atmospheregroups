"use client";

import { useState } from "react";
import c from "./cards.module.css";
import { Avatar, Dot, Icon, Photo, SkyArt } from "./parts";
import { APPS, type AppId, type Card, type Door, PEOPLE } from "./script";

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
        <span className={c.domain}>opensocial.group</span>
        <span className={c.title}>Open Social</span>
        <span className={c.desc}>
          A proposed standard that gives a group its own account on the open network, with its
          members and roles. Any app can work with the group.
        </span>
      </span>
    </a>
  );
}

const GOING = [PEOPLE.maya, PEOPLE.priya, PEOPLE.jonah, PEOPLE.lena];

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

const LIST = [
  { title: "Piranesi", by: "Susanna Clarke", votes: 14 },
  { title: "Braiding Sweetgrass", by: "Robin Wall Kimmerer", votes: 11 },
  { title: "The Dispossessed", by: "Ursula K. Le Guin", votes: 9 },
];

function ListCard() {
  return (
    <div className={c.card}>
      <From app="dogear" />
      <p className={c.title}>Next year's picks</p>
      <ol className={c.list}>
        {LIST.map((b, i) => (
          <li key={b.title}>
            <span className={c.rank}>{i + 1}</span>
            <span className={c.book}>
              <span className={c.bookTitle}>{b.title}</span>
              <span className={c.by}>{b.by}</span>
            </span>
            <span className={c.votes}>
              <span className={c.bar} style={{ transform: `scaleX(${b.votes / 14})` }} />
              {b.votes}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SiteCard() {
  return (
    <div className={`${c.card} ${c.site}`}>
      <From app="porch" />
      <div className={c.browser}>
        <p className={c.address}>
          <Icon name="lock" /> No Boys Book Club
        </p>
        <div className={c.page}>
          <SkyArt className={c.pageArt} />
          <p className={c.pageTitle}>No Boys Book Club</p>
          <p className={c.pageText}>
            We read one book a month and meet on the second Thursday at Oak Hill Library. New
            members welcome.
          </p>
          <p className={c.pageNext}>
            Next: The Overstory
            <Dot />
            Thu&nbsp;12&nbsp;Nov
          </p>
        </div>
      </div>
    </div>
  );
}

function StandardCard() {
  return (
    <div className={`${c.card} ${c.standard}`}>
      <p className={c.domain}>opensocial.group/docs</p>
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
          Lexicons: group.opensocial.*
        </a>
      </p>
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
    case "list":
      return <ListCard />;
    case "site":
      return <SiteCard />;
    case "standard":
      return <StandardCard />;
  }
}

export function DoorCard({ door, title, text }: { door: Door; title: string; text: string }) {
  return (
    <a className={`${c.card} ${c.door}`} href={`/for/${door.slug}/`}>
      <span className={c.domain}>opensocial.group/for/{door.slug}</span>
      <span className={c.bigTitle}>{title}</span>
      <span className={c.desc}>{text}</span>
      <span className={c.go}>
        Open the page <Icon name="arrow" />
      </span>
    </a>
  );
}
