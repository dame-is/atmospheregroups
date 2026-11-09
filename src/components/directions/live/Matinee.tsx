"use client";

// Matinee: a film diary, the kind of app where you log what you watched and
// rate it. Dark like a cinema, tall condensed titles, a row of posters. The
// club keeps a list there of films made from books it has read, and its
// members can add to it. Logging a film writes to your own diary, not the
// group's. On screen: the list, and the posters to log.

import { AppIcon, Icon, POSTER_INK, Poster } from "./art";
import { GroupAvatar } from "./avatar";
import m from "./matinee.module.css";
import { delay, Gone, Head } from "./shared";
import { GROUP, hostOf, memberTotal, useLive } from "./store";
import w from "./world.module.css";

// Five stars, filled to the club's average.
function Stars({ rating }: { rating: number }) {
  const row = (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z" />
        </svg>
      ))}
    </>
  );
  return (
    <span className={m.stars}>
      <span className={m.vh}>Club average {rating} out of 5</span>
      <span className={m.starsDim} aria-hidden="true">
        {row}
      </span>
      <span className={m.starsOn} aria-hidden="true" style={{ width: `${(rating / 5) * 100}%` }}>
        {row}
      </span>
    </span>
  );
}

export function Matinee() {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const mine = state.myLogs.length;

  return (
    <div className={`${w.world} ${m.world}`}>
      <div className={`${w.bg} ${m.bg}`} aria-hidden="true" />
      <div className={w.shell}>
        <Head
          app="matinee"
          leaveClass={m.leave}
          brand={
            <span className={m.brand}>
              <AppIcon app="matinee" size={30} />
              <span className={m.word}>matinee</span>
            </span>
          }
        />
        {state.left.matinee ? (
          <Gone app="matinee" className={m.gone} buttonClass={m.goneButton} />
        ) : (
          <div className={m.body}>
            <section className={m.list} aria-labelledby="matinee-list">
              <p className={`${m.owner} ${w.rise}`} style={delay(0.15)}>
                <GroupAvatar size={52} crop="circle" />
                <span>
                  A list by
                  <br />
                  <b>{GROUP.name}</b>
                </span>
              </p>
              <h2 id="matinee-list" className={`${m.title} ${w.rise}`} style={delay(0.25)}>
                Read it, then watched it
              </h2>
              <p className={`${m.meta} ${w.rise}`} style={delay(0.32)}>
                {state.films.length} films of books the club read.{" "}
                <b key={members} className={m.bump}>
                  {members}
                </b>{" "}
                members can add to it.
              </p>
              <p className={`${m.hint} ${w.rise}`} style={delay(0.38)}>
                {mine
                  ? `You've logged ${mine} of them. They're in your diary, not the club's.`
                  : "Tap a poster to log it in your diary."}
              </p>
              {state.moves > 0 && (
                <p className={m.synced} role="status">
                  The group lives at {hostOf(state.hostId).name} now. The list and its {members}{" "}
                  members are all here, and your diary never moved.
                </p>
              )}
            </section>

            <ol className={m.posters}>
              {state.films.map((f, i) => {
                const logged = state.myLogs.includes(f.id);
                return (
                  <li key={f.id} className={w.rise} style={delay(0.3 + i * 0.06)}>
                    <button
                      type="button"
                      className={m.poster}
                      aria-pressed={logged}
                      aria-label={`${f.title}, ${f.year}. Log it`}
                      onClick={() => dispatch({ type: "log", id: f.id })}
                    >
                      <Poster poster={f.poster} />
                      <span className={m.posterTitle} style={{ color: POSTER_INK[f.poster] }}>
                        {f.title}
                      </span>
                      {logged && (
                        <span className={m.logged}>
                          <Icon name="eye" size={14} />
                          Logged
                        </span>
                      )}
                    </button>
                    <p className={m.film}>
                      <span className={m.year}>{f.year}</span>
                      <Stars rating={f.rating} />
                    </p>
                    <p className={m.logs}>
                      <Icon name="eye" size={13} />
                      <b key={f.logs} className={m.bump}>
                        {f.logs}
                      </b>
                      <span className={m.vh}> members logged it</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
