"use client";

// Porch: the group's own website, made with a (made-up) site builder. Bright
// open sky, a green field, big friendly type. As an admin you also see who
// runs the group and where its account lives, and can change both.

import { AppIcon, Face, Icon } from "./art";
import p from "./porch.module.css";
import { delay, Gone, Head } from "./shared";
import { firstName, goingCount, HOSTS, hostOf, memberTotal, type Role, useLive } from "./store";
import w from "./world.module.css";

const ROLE_ROWS = ["priya", "jonah", "sam", "ada"];

export function Porch() {
  const { state, dispatch } = useLive();
  const host = hostOf(state.hostId);
  const moving = state.move.phase === "moving";
  const members = memberTotal(state);
  const admins = state.people.filter((x) => x.role === "admin");
  const rows = ROLE_ROWS.map((id) => state.people.find((x) => x.id === id)).filter(
    (x) => x !== undefined,
  );
  const newest = state.people.find((x) => x.fresh);

  return (
    <div className={`${w.world} ${p.world}`}>
      <div className={`${w.bg} ${p.sky}`} aria-hidden="true">
        <div className={p.sun} />
        <svg
          aria-hidden="true"
          className={p.clouds}
          viewBox="0 0 1600 500"
          preserveAspectRatio="xMidYMin slice"
        >
          <defs>
            <filter id="porch-cloud" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
          <g filter="url(#porch-cloud)" fill="#fff">
            <g className={p.cloudA} opacity="0.92">
              <ellipse cx="1090" cy="170" rx="120" ry="44" />
              <ellipse cx="1170" cy="140" rx="90" ry="58" />
              <ellipse cx="1250" cy="168" rx="110" ry="40" />
            </g>
            <g className={p.cloudB} opacity="0.7">
              <ellipse cx="420" cy="330" rx="150" ry="34" />
              <ellipse cx="500" cy="306" rx="90" ry="40" />
            </g>
            <g className={p.cloudA} opacity="0.55">
              <ellipse cx="1420" cy="360" rx="130" ry="28" />
              <ellipse cx="1480" cy="340" rx="70" ry="30" />
            </g>
          </g>
        </svg>
        <svg
          aria-hidden="true"
          className={p.hills}
          viewBox="0 0 1600 360"
          preserveAspectRatio="none"
        >
          <path d="M0 150C260 70 520 60 820 112s560 30 780-40V360H0Z" fill="#7fd27a" />
          <path d="M0 210c300-70 700-88 1000-40s450 40 600 8V360H0Z" fill="#43b55e" />
          <path d="M0 280c380-50 900-60 1600-10V360H0Z" fill="#23904a" />
        </svg>
      </div>
      <div className={w.shell}>
        <Head
          app="porch"
          leaveClass={p.leave}
          brand={
            <span className={p.brand}>
              <AppIcon app="porch" size={30} />
              <span className={p.word}>porch</span>
              <span className={p.path}>/ riverside</span>
            </span>
          }
        />
        {state.left.porch ? (
          <Gone app="porch" className={p.gone} buttonClass={p.goneButton} />
        ) : (
          <div className={p.body}>
            <section className={p.hero}>
              <p className={`${p.kicker} ${w.rise}`} style={delay(0.25)}>
                A book club by the river, since 2017
              </p>
              <h2 className={`${p.title} ${w.rise}`} style={delay(0.35)}>
                Riverside
                <br />
                Book Club
              </h2>
              <p className={`${p.lede} ${w.rise}`} style={delay(0.5)}>
                One book a month, read slowly and talked over on the second Thursday at Riverside
                Library. Everyone is welcome.
              </p>
              <p className={`${p.next} ${w.rise}`} style={delay(0.6)}>
                <span className={p.nextTag}>Next</span>
                <span>
                  Thu 12 Nov, 7 pm · <em>The Overstory</em>, part two
                </span>
                <b key={goingCount(state)} className={p.bump}>
                  {goingCount(state)} going
                </b>
              </p>
            </section>

            <div className={`${p.cards} ${w.rise}`} style={delay(0.7)}>
              <section className={p.card} aria-labelledby="porch-people">
                <div className={p.cardHead}>
                  <h3 id="porch-people">People and roles</h3>
                  <span className={p.count}>
                    <b key={members} className={p.bump}>
                      {members}
                    </b>{" "}
                    members
                    {newest && <span className={p.newest}> · newest {newest.name}</span>}
                  </span>
                </div>
                <p className={p.admins}>
                  <span className={p.faces}>
                    {admins.map((x) => (
                      <Face key={x.id} p={x} size={26} ring="#ffffff" />
                    ))}
                  </span>
                  Admins: {admins.map((x) => (x.you ? "you" : firstName(x))).join(", ")}
                  {state.hidden.admins ? ` and ${state.hidden.admins} more` : ""}
                </p>
                <ul className={p.people}>
                  {rows.map((x) => (
                    <li key={x.id}>
                      <Face p={x} size={30} />
                      <span className={p.personName}>{x.name}</span>
                      <fieldset className={p.seg}>
                        <legend className={p.sr}>{x.name}'s role</legend>
                        {(["member", "moderator"] as Role[]).map((r) => (
                          <button
                            key={r}
                            type="button"
                            aria-pressed={x.role === r}
                            onClick={() => dispatch({ type: "role", id: x.id, role: r })}
                          >
                            {r === "member" ? "Member" : "Moderator"}
                          </button>
                        ))}
                      </fieldset>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={`${p.card} ${p.hostCard}`} aria-labelledby="porch-home">
                <div className={p.cardHead}>
                  <h3 id="porch-home">Where the group lives</h3>
                </div>
                <p className={p.hostName}>
                  <span key={host.id} className={p.bump}>
                    {moving ? hostOf(state.move.to).name : host.name}
                  </span>
                  <span className={p.hostPlace}>
                    {moving ? "moving…" : `${host.place} · ${host.domain}`}
                  </span>
                </p>
                {moving ? (
                  <div className={p.progress} role="status">
                    <span className={p.bar} />
                    Copying {state.records.toLocaleString("en-US")} records to{" "}
                    {hostOf(state.move.to).name}
                  </div>
                ) : state.moves > 0 ? (
                  <p className={p.moved} role="status">
                    <Icon name="check" size={16} />
                    This site now loads the group from {host.name}. All {members} members and their
                    roles are here.
                  </p>
                ) : (
                  <p className={p.hostNote}>
                    A host keeps the group's account. Move it and the members, the roles and this
                    site all come along.
                  </p>
                )}
                <div className={p.moves}>
                  {HOSTS.filter((h) => h.id !== state.hostId).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      disabled={moving}
                      onClick={() => dispatch({ type: "move", to: h.id })}
                    >
                      Move to {h.name}
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
