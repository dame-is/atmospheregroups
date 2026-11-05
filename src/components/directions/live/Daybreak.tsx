"use client";

// Daybreak: a calendar. Sunrise paper and one enormous date. It reads the
// group's members to know who's invited, and each RSVP is a record in the
// person's own repo.

import { AppIcon, Face, Icon } from "./art";
import d from "./daybreak.module.css";
import { delay, Gone, Head } from "./shared";
import { goingCount, hostOf, leading, person, useLive } from "./store";
import w from "./world.module.css";

export function Daybreak() {
  const { state, dispatch } = useLive();
  const going = state.going.includes("you");
  const count = goingCount(state);
  const named = state.going
    .map((id) => person(state, id))
    .filter((x) => x !== undefined)
    .reverse();
  const top = leading(state);
  const second = [...state.picks].sort((a, b) => b.votes - a.votes)[1];

  return (
    <div className={`${w.world} ${d.world}`}>
      <div className={`${w.bg} ${d.bg}`} aria-hidden="true">
        <div className={d.sun} />
        <div className={d.bands} />
      </div>
      <div className={w.shell}>
        <Head
          app="daybreak"
          leaveClass={d.leave}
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
            <div className={`${d.date} ${w.rise}`} style={delay(0.15)} aria-hidden="true">
              <span className={d.num}>12</span>
              <span className={d.month}>Nov</span>
            </div>
            <section className={d.info} aria-labelledby="daybreak-title">
              <p className={`${d.when} ${w.rise}`} style={delay(0.3)}>
                <b>Thursday</b> 12 November · 7 pm
              </p>
              <h2 id="daybreak-title" className={`${d.title} ${w.rise}`} style={delay(0.38)}>
                The Overstory, part two
              </h2>
              <p className={`${d.where} ${w.rise}`} style={delay(0.44)}>
                Riverside Library, room 2 · Riverside Book Club
              </p>
              <div className={`${d.going} ${w.rise}`} style={delay(0.5)}>
                <span className={d.faces}>
                  {named.slice(0, 7).map((x) => (
                    <span key={x.id} className={d.faceWrap} data-fresh={x.fresh ? "" : undefined}>
                      <Face p={x} size={38} ring="#fff4e6" />
                    </span>
                  ))}
                </span>
                <span className={d.goingText}>
                  <span>
                    <b key={count} className={d.bump}>
                      {count}
                    </b>{" "}
                    going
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
                </span>
              </div>
              <button
                type="button"
                className={`${d.rsvp} ${w.rise}`}
                style={delay(0.56)}
                aria-pressed={going}
                onClick={() => dispatch({ type: "rsvp" })}
              >
                <Icon name={going ? "check" : "plus"} size={18} />
                {going ? "You're going" : "I'm going"}
              </button>
              {state.moves > 0 && (
                <p className={d.synced} role="status">
                  <Icon name="check" size={14} /> Read the group from {hostOf(state.hostId).domain}.
                  The same {count} people are going.
                </p>
              )}
              <ul className={`${d.later} ${w.rise}`} style={delay(0.62)}>
                <li>
                  <span className={d.laterDate}>
                    10<small>Dec</small>
                  </span>
                  <span>
                    December pick
                    <small>
                      {top.title} leads {top.votes} to {second.votes} in Dogear
                    </small>
                  </span>
                </li>
                <li>
                  <span className={d.laterDate}>
                    9<small>Jan</small>
                  </span>
                  <span>
                    Winter book swap
                    <small>At Mara's, 2 pm</small>
                  </span>
                </li>
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
