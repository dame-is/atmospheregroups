"use client";

import e from "./express.module.css";
import { Homes } from "./homes";
import { Chapter, Handle } from "./parts";
import { useCompare } from "./useCompare";

// The same six groups, twice. Left of the line they're in FriendCorp's one
// template, names cut to fit. Right of it they're outside, each in a home of
// its own (homes.tsx), in the same six slots, so the line can pass through a
// card and show both. Drag the line to compare. Copy is draft.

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
      <div className={e.grid}>
        <Homes cell={e.cell} />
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
        cut short. Outside, each has a home of its own in the same place: the book club a shelf and
        its meeting dates, the coffee shop its sign, the run club Saturday&apos;s route, the garden
        a map of its beds, the choir a line of music, the tool library a list of what&apos;s in.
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
