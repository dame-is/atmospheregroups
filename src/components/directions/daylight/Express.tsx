"use client";

import e from "./express.module.css";
import { Chapter, Handle } from "./parts";
import { useCompare } from "./useCompare";

// The same six groups, twice. Left of the line they're in FriendCorp's one
// template, names cut to fit. Right of it they're outside, each with a look
// of its own: a library card, a matchbox, a race bib, a garden sign, a record
// sleeve, a tool tag. Drag the line to compare. Copy is draft.

const GROUPS = [
  { key: "book", name: "Overdue Book Club", count: "214 members" },
  { key: "coffee", name: "Matchbox Coffee Shop", count: "312 members" },
  { key: "run", name: "Austin Run Club", count: "38 members" },
  { key: "garden", name: "Maple Street Garden", count: "61 members" },
  { key: "choir", name: "Low Tide Choir", count: "27 members" },
  { key: "tools", name: "Northside Tool Library", count: "140 members" },
];

// FriendCorp cuts every name to fit its one card.
const squeeze = (name: string) => (name.length > 17 ? `${name.slice(0, 16).trimEnd()}…` : name);

function FriendCorp() {
  return (
    <div className={e.corp} aria-hidden="true">
      <div className={e.corpBar}>
        <span className={e.corpLogo}>
          <i />
          <i />
        </span>
        <b>FriendCorp</b>
        <span className={e.corpSearch}>Search FriendCorp</span>
        <span className={e.corpNav}>
          <span>Home</span>
          <span data-on="">Groups</span>
          <span>Messages</span>
        </span>
      </div>
      <p className={e.corpHead}>Your groups</p>
      <div className={e.grid}>
        {GROUPS.map((g) => (
          <div key={g.key} className={e.corpCard}>
            <div className={e.corpCover} />
            <div className={e.corpRow}>
              <span className={e.corpAvatar} />
              <span className={e.corpText}>
                <b>{squeeze(g.name)}</b>
                <span>Group · {g.count}</span>
              </span>
            </div>
            <span className={e.corpBtn}>View group</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Outside() {
  return (
    <div className={e.open} aria-hidden="true">
      <span className={e.clouds} />
      <div className={e.grid}>
        <div className={e.cell}>
          <div className={e.card}>
            <span className={e.cardBand}>Overdue</span>
            <b>
              Book
              <br />
              Club
            </b>
            <span className={e.cardRules}>
              <i />
              <i />
              <i />
            </span>
            <span className={e.cardStamp}>Thu 7 pm</span>
          </div>
        </div>
        <div className={e.cell}>
          <div className={e.matchbox}>
            <span className={e.boxFace}>
              <b>Matchbox</b>
              <small>Coffee Shop</small>
            </span>
            <span className={e.striker} />
            <span className={e.match} />
          </div>
        </div>
        <div className={e.cell}>
          <div className={e.bib}>
            <span className={e.bibTop}>Austin Run Club</span>
            <b>38</b>
            <small>Saturdays, 7 am</small>
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className={e.cell}>
          <div className={e.garden}>
            <svg viewBox="0 0 80 60" aria-hidden="true">
              <path d="M40 58V30" />
              <path d="M40 34C26 34 18 24 18 12c14 0 22 8 22 22Z" />
              <path d="M40 30c12 0 22-8 22-22-14 0-22 8-22 22Z" />
            </svg>
            <b>
              Maple Street
              <br />
              Garden
            </b>
          </div>
        </div>
        <div className={e.cell}>
          <div className={e.choir}>
            <span className={e.disc}>
              <i />
            </span>
            <span className={e.sleeve}>
              <b>
                Low Tide
                <br />
                Choir
              </b>
            </span>
          </div>
        </div>
        <div className={e.cell}>
          <div className={e.tools}>
            <span className={e.toolsHole} />
            <b>
              Northside
              <br />
              Tool Library
            </b>
            <span className={e.hazard} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Express() {
  const compare = useCompare({
    rest: 50,
    grab: "frame",
    lean: 14,
    say: (x) => `${x} percent FriendCorp`,
  });

  return (
    <Chapter
      id="dl-express"
      title="Groups that can express themselves."
      lede="A platform has one template, and every group gets poured into it. Out in the open a book club can look like a book club and a run club like a run club. Drag the line across."
    >
      <p className={e.sr}>
        Six groups shown twice. Inside FriendCorp they are six identical grey cards with their names
        cut short. Outside, under the sky, each has its own look: a library card, a matchbox, a race
        bib, a garden sign, a record sleeve and a tool tag.
      </p>
      <div ref={compare.frame} className={e.frame} onPointerDown={compare.onPointerDown}>
        <Outside />
        <FriendCorp />
        <Handle compare={compare} start={50} label="Compare FriendCorp with the open" />
      </div>
      <div className={e.captions}>
        <p>On FriendCorp, every group gets the same box.</p>
        <p>Out here, each one looks like itself.</p>
      </div>
    </Chapter>
  );
}
