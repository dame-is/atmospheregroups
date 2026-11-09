"use client";

// Daybreak: an events app, the kind you send a link from and people tap
// "going". Warm white, a cover picture, the details in a column. It reads
// the group's members to know who's invited, and each RSVP is a record in the
// person's own repo. On screen: the event page for the club's next meeting.

import { AppIcon, Face, Icon } from "./art";
import { GroupAvatar } from "./avatar";
import d from "./daybreak.module.css";
import { delay, Gone, Head } from "./shared";
import { GROUP, goingCount, hostOf, person, useLive } from "./store";
import w from "./world.module.css";

// The event's cover: a sunrise through the trees, for a book about trees.
function Cover() {
  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={d.coverArt}
    >
      <defs>
        <linearGradient id="daybreak-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a8" />
          <stop offset="0.6" stopColor="#ff9a5c" />
          <stop offset="1" stopColor="#e8461a" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#daybreak-sky)" />
      <circle cx="200" cy="250" r="78" fill="#fff1d6" opacity="0.9" />
      <g fill="#4a1c08">
        <path d="M0 400V300l30-60 30 60v-30l30-70 30 70v130Z" />
        <path d="M250 400V280l35-80 35 80v-20l30-60 30 60v140Z" />
        <rect y="330" width="400" height="70" />
      </g>
    </svg>
  );
}

export function Daybreak() {
  const { state, dispatch } = useLive();
  const going = state.going.includes("you");
  const count = goingCount(state);
  const named = state.going
    .map((id) => person(state, id))
    .filter((x) => x !== undefined)
    .reverse();

  return (
    <div className={`${w.world} ${d.world}`}>
      <div className={w.shell}>
        <Head
          app="daybreak"
          leaveClass={d.leave}
          nav={["Events", "Calendars", "Discover"]}
          search="Search events"
          brand={
            <span className={d.brand}>
              <AppIcon app="daybreak" size={30} />
              <span className={d.word}>Daybreak</span>
            </span>
          }
        />
        {state.left.daybreak ? (
          <Gone app="daybreak" className={d.gone} buttonClass={d.goneButton} />
        ) : (
          <div className={d.body}>
            <aside className={`${d.side} ${w.rise}`} style={delay(0.15)}>
              <div className={d.cover}>
                <Cover />
              </div>
              <div className={d.hosted}>
                <p className={d.label}>Hosted by</p>
                <p className={d.host}>
                  <GroupAvatar size={36} crop="square" />
                  <b>{GROUP.name}</b>
                </p>
              </div>
            </aside>

            <section
              className={`${d.main} ${w.rise}`}
              style={delay(0.25)}
              aria-labelledby="daybreak-title"
            >
              <h2 id="daybreak-title" className={d.title}>
                The Overstory, part two
              </h2>
              <div className={d.facts}>
                <p className={d.fact}>
                  <span className={d.tile} aria-hidden="true">
                    <span>Nov</span>
                    <b>12</b>
                  </span>
                  <span>
                    <b>Thursday 12 November</b>
                    <small>7:00 to 9:00 pm</small>
                  </span>
                </p>
                <p className={d.fact}>
                  <span className={d.tile} aria-hidden="true">
                    <Icon name="place" size={20} />
                  </span>
                  <span>
                    <b>Oak Hill Library</b>
                    <small>Room 2, upstairs</small>
                  </span>
                </p>
              </div>

              <div className={d.rsvpCard}>
                <p className={d.rsvpHead}>
                  {going ? "You're going." : "Coming along?"}
                  <small>Members of {GROUP.name} are invited.</small>
                </p>
                <button
                  type="button"
                  className={d.rsvp}
                  aria-pressed={going}
                  onClick={() => dispatch({ type: "rsvp" })}
                >
                  <Icon name={going ? "check" : "plus"} size={17} />
                  {going ? "Going" : "I'm going"}
                </button>
              </div>

              <div className={d.guests}>
                <p className={d.label}>
                  <b key={count} className={d.bump}>
                    {count}
                  </b>{" "}
                  going
                </p>
                <div className={d.going}>
                  <span className={d.faces}>
                    {named.slice(0, 7).map((x) => (
                      <span key={x.id} className={d.faceWrap}>
                        <Face p={x} size={32} ring="#ffffff" />
                      </span>
                    ))}
                  </span>
                  <span className={d.names}>
                    {named
                      .slice(0, 3)
                      .map((x) =>
                        x.you ? "you" : `${x.name.split(" ")[0]}${x.fresh ? " (new)" : ""}`,
                      )
                      .join(", ")}{" "}
                    and {count - Math.min(3, named.length)} more
                  </span>
                </div>
              </div>

              <div className={d.about}>
                <p className={d.label}>About</p>
                <p>
                  Part two of The Overstory, chapters 9 to 16. Tea and biscuits as usual. New
                  readers welcome, even if you haven't finished.
                </p>
              </div>

              {state.moves > 0 && (
                <p className={d.synced} role="status">
                  <Icon name="check" size={14} /> Read the group from {hostOf(state.hostId).domain}.
                  The same {count} people are going.
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
