"use client";

// Dogear: a reading club app. Cream paper, a book serif, covers you can vote
// for. Your vote folds the corner of the cover. Its readers are the group's
// members. On screen: what the club is reading, and the vote for what's next.

import { AppIcon, Icon } from "./art";
import { GroupAvatar } from "./avatar";
import g from "./dogear.module.css";
import { delay, Gone, Head } from "./shared";
import { GROUP, hostOf, memberTotal, useLive } from "./store";
import w from "./world.module.css";

export function Dogear() {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const total = state.picks.reduce((n, p) => n + p.votes, 0);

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
              <span className={g.plate}>
                <GroupAvatar size={80} crop="circle" tilt={-8} />
              </span>
              <p className={`${g.label} ${w.rise}`} style={delay(0.2)}>
                {GROUP.name} is reading
              </p>
              <h2 id="dogear-now" className={`${g.book} ${w.rise}`} style={delay(0.3)}>
                The Overstory
              </h2>
              <p className={`${g.author} ${w.rise}`} style={delay(0.36)}>
                by Richard Powers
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
                {state.myVote ? "Your vote folds the corner. " : "Tap a cover to vote. "}
                <b key={members} className={g.bump}>
                  {members}
                </b>{" "}
                readers can vote until the 30th.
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
