"use client";

// Dogear: a books app, the kind where you track what you're reading and join
// reading groups. Paper white, a book serif, cards. The club's page lists the
// book it's reading and a poll for the next one; its readers are the group's
// members.

import { AppIcon, Icon } from "./art";
import { GroupAvatar } from "./avatar";
import g from "./dogear.module.css";
import { delay, Gone, Head } from "./shared";
import { GROUP, hostOf, memberTotal, useLive } from "./store";
import w from "./world.module.css";

function Stars({ n }: { n: number }) {
  return (
    <span className={g.stars} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} data-on={i < n || undefined}>
          <Icon name="star" size={15} />
        </span>
      ))}
    </span>
  );
}

export function Dogear() {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const total = state.picks.reduce((n, p) => n + p.votes, 0);

  return (
    <div className={`${w.world} ${g.world}`}>
      <div className={w.shell}>
        <Head
          app="dogear"
          leaveClass={g.leave}
          nav={["Home", "My books", "Browse", "Groups"]}
          search="Search books"
          brand={
            <span className={g.brand}>
              <AppIcon app="dogear" size={30} />
              <span className={g.word}>dogear</span>
            </span>
          }
        />
        {state.left.dogear ? (
          <Gone app="dogear" className={g.gone} buttonClass={g.goneButton} />
        ) : (
          <div className={g.body}>
            <section className={`${g.group} ${w.rise}`} style={delay(0.15)}>
              <GroupAvatar size={72} crop="circle" />
              <div className={g.groupText}>
                <h2>{GROUP.name}</h2>
                <p>
                  Book club ·{" "}
                  <b key={members} className={g.bump}>
                    {members}
                  </b>{" "}
                  members · Meets Thursdays
                </p>
              </div>
              <span className={g.member} aria-hidden="true">
                <Icon name="check" size={15} />
                Member
              </span>
            </section>

            <div className={g.tabs} aria-hidden="true">
              <span data-on="">Currently reading</span>
              <span>Bookshelf</span>
              <span>Polls</span>
              <span>Discussion</span>
              <span>Members</span>
            </div>

            <div className={g.cols}>
              <section
                className={`${g.card} ${w.rise}`}
                style={delay(0.25)}
                aria-labelledby="dogear-now"
              >
                <h3 className={g.cardHead}>Currently reading</h3>
                <div className={g.book}>
                  <div className={g.cover} aria-hidden="true">
                    <span>The Overstory</span>
                    <small>Richard Powers</small>
                  </div>
                  <div className={g.bookText}>
                    <h4 id="dogear-now">The Overstory</h4>
                    <p className={g.by}>by Richard Powers</p>
                    <p className={g.rating}>
                      <Stars n={4} />
                      4.2 · 1,906 ratings
                    </p>
                    <p className={g.where}>The club is on part two.</p>
                    <span className={g.bar} aria-hidden="true">
                      <span style={{ width: "46%" }} />
                    </span>
                    <p className={g.small}>Next meeting Thursday 12 November</p>
                  </div>
                </div>
              </section>

              <section
                className={`${g.card} ${w.rise}`}
                style={delay(0.32)}
                aria-labelledby="dogear-vote"
              >
                <h3 id="dogear-vote" className={g.cardHead}>
                  Poll: December's book
                </h3>
                <ol className={g.options}>
                  {state.picks.map((p) => {
                    const mine = state.myVote === p.id;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          className={g.option}
                          aria-pressed={mine}
                          onClick={() => dispatch({ type: "vote", id: p.id })}
                        >
                          <span
                            className={g.mini}
                            style={{ background: p.cover }}
                            aria-hidden="true"
                          />
                          <span className={g.optText}>
                            <b>{p.title}</b>
                            <small>{p.author}</small>
                            <span className={g.optBar} aria-hidden="true">
                              <span style={{ width: `${(p.votes / total) * 100}%` }} />
                            </span>
                          </span>
                          <span className={g.optVotes}>
                            {mine && <Icon name="check" size={14} />}
                            <b key={p.votes} className={g.bump}>
                              {p.votes}
                            </b>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <p className={g.small}>
                  {state.myVote ? "You voted. " : "Pick one to vote. "}
                  {members} members can vote until 30 November.
                </p>
                {state.moves > 0 && (
                  <p className={g.synced} role="status">
                    The group lives at {hostOf(state.hostId).name} now. All {members} readers are
                    here, and the votes never moved: each one is in its reader's own repo.
                  </p>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
