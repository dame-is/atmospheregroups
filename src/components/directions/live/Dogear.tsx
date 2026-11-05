"use client";

// Dogear: a reading club app. Cream paper, a book serif, covers you can vote
// for. Your vote folds the corner of the cover. Its readers are the group's
// members.

import { AppIcon, Icon } from "./art";
import g from "./dogear.module.css";
import { delay, Gone, Head } from "./shared";
import { hostOf, memberTotal, useLive } from "./store";
import w from "./world.module.css";

export function Dogear() {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const total = state.picks.reduce((n, p) => n + p.votes, 0);
  const fresh = state.people.filter((x) => x.fresh);

  return (
    <div className={`${w.world} ${g.world}`}>
      <div className={`${w.bg} ${g.bg}`} aria-hidden="true" />
      <div className={w.shell}>
        <Head
          app="dogear"
          leaveClass={g.leave}
          brand={
            <span className={g.brand}>
              <AppIcon app="dogear" size={30} />
              <span className={g.word}>Dogear</span>
            </span>
          }
        />
        {state.left.dogear ? (
          <Gone app="dogear" className={g.gone} buttonClass={g.goneButton} />
        ) : (
          <div className={g.body}>
            <section className={g.now} aria-labelledby="dogear-now">
              <p className={`${g.label} ${w.rise}`} style={delay(0.2)}>
                Riverside Book Club is reading
              </p>
              <h2 id="dogear-now" className={`${g.book} ${w.rise}`} style={delay(0.3)}>
                The Overstory
              </h2>
              <p className={`${g.author} ${w.rise}`} style={delay(0.36)}>
                by Richard Powers
              </p>
              <div className={`${g.progress} ${w.rise}`} style={delay(0.42)}>
                <span className={g.track}>
                  <span style={{ width: "72%" }} />
                </span>
                <span>Chapter 9 of 12 · we talk on Thursday</span>
              </div>
              <blockquote className={`${g.note} ${w.rise}`} style={delay(0.5)}>
                <p>“Bring a tree fact.”</p>
                <cite>Mara, in the margin of chapter 9</cite>
              </blockquote>
              <p className={`${g.readers} ${w.rise}`} style={delay(0.56)}>
                <b key={members} className={g.bump}>
                  {members}
                </b>{" "}
                readers
                {fresh.length > 0 && (
                  <> · welcome, {fresh.map((x) => x.name.split(" ")[0]).join(" and ")}</>
                )}
              </p>
            </section>

            <section className={g.vote} aria-labelledby="dogear-vote">
              <h3 id="dogear-vote" className={`${g.voteHead} ${w.rise}`} style={delay(0.35)}>
                Choose December's book
              </h3>
              <ol className={g.covers}>
                {state.picks.map((p, i) => {
                  const mine = state.myVote === p.id;
                  return (
                    <li key={p.id} className={w.rise} style={delay(0.42 + i * 0.08)}>
                      <button
                        type="button"
                        className={g.cover}
                        aria-pressed={mine}
                        style={{ background: p.cover, color: p.ink }}
                        onClick={() => dispatch({ type: "vote", id: p.id })}
                      >
                        <span className={g.coverTitle}>{p.title}</span>
                        <span className={g.coverAuthor}>{p.author}</span>
                        <span className={g.fold} aria-hidden="true" />
                      </button>
                      <span className={g.votes}>
                        <span className={g.voteBar}>
                          <span style={{ width: `${(p.votes / total) * 100}%` }} />
                        </span>
                        <b key={p.votes} className={g.bump}>
                          {p.votes}
                        </b>
                        {mine && <Icon name="check" size={14} />}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className={g.voteNote}>
                {state.myVote
                  ? "Your vote folds the corner. Change it any time before the 30th."
                  : "Tap a cover to vote. Voting closes on the 30th."}
              </p>
              {state.moves > 0 && (
                <p className={g.synced} role="status">
                  The group lives at {hostOf(state.hostId).name} now. All {members} readers are
                  here, and the votes never moved: each one is in its reader's own repo.
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
