"use client";

// Albedo: a photo app, the kind with shared albums. A dark gallery and a grid
// of pictures. Albums are shared with the group's members, so the list of
// who can see them comes from the group's own account. On screen: the club's
// summer album, and a way to add a photo.

import a from "./albedo.module.css";
import { AppIcon, Icon, Scene } from "./art";
import { GroupAvatar } from "./avatar";
import { delay, Gone, Head } from "./shared";
import { GROUP, hostOf, memberTotal, person, useLive } from "./store";
import w from "./world.module.css";

// How many pictures the grid shows before the "more" tile.
const SHOWN = 7;

export function Albedo() {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const fresh = state.people.filter((x) => x.fresh);
  const shown = state.photos.slice(0, SHOWN);
  const more = state.photoTotal - shown.length;

  return (
    <div className={`${w.world} ${a.world}`}>
      <div className={w.shell}>
        <Head
          app="albedo"
          leaveClass={a.leave}
          nav={["Photos", "Albums", "Sharing"]}
          search="Search your photos"
          brand={
            <span className={a.brand}>
              <AppIcon app="albedo" size={28} />
              <span className={a.word}>Albedo</span>
            </span>
          }
        />
        {state.left.albedo ? (
          <Gone app="albedo" className={a.gone} buttonClass={a.goneButton} />
        ) : (
          <div className={a.body}>
            <section
              className={`${a.top} ${w.rise}`}
              style={delay(0.15)}
              aria-labelledby="albedo-album"
            >
              <div className={a.topText}>
                <p className={a.crumbs} aria-hidden="true">
                  Albums <Icon name="arrow" size={12} /> Shared with you
                </p>
                <h2 id="albedo-album" className={a.album}>
                  Summer picnic
                </h2>
                <p className={a.owner}>
                  <GroupAvatar size={28} crop="square" />
                  <span>
                    <b>{GROUP.name}</b> ·{" "}
                    <b key={`p-${state.photoTotal}`} className={a.bump}>
                      {state.photoTotal}
                    </b>{" "}
                    photos · shared with{" "}
                    <b key={`m-${members}`} className={a.bump}>
                      {members}
                    </b>{" "}
                    members
                    {fresh.length > 0 &&
                      `, including ${fresh.map((x) => x.name.split(" ")[0]).join(" and ")}`}
                  </span>
                </p>
              </div>
              <button type="button" className={a.add} onClick={() => dispatch({ type: "photo" })}>
                <Icon name="plus" size={17} />
                Add photo
              </button>
            </section>

            <ul className={`${a.grid} ${w.rise}`} style={delay(0.25)} aria-label="Photos">
              {shown.map((ph) => {
                const by = person(state, ph.by);
                return (
                  <li
                    key={ph.id}
                    className={a.tile}
                    data-fresh={ph.fresh ? "" : undefined}
                    role="img"
                    aria-label={`${ph.title}, ${by?.you ? "your photo" : `by ${by?.name ?? "a member"}`}`}
                  >
                    <Scene scene={ph.scene} />
                    <span className={a.caption} aria-hidden="true">
                      {by?.you ? "You" : by?.name.split(" ")[0]}
                    </span>
                  </li>
                );
              })}
              {more > 0 && (
                <li className={`${a.tile} ${a.more}`}>
                  <span>+{more}</span>
                </li>
              )}
            </ul>

            {state.moves > 0 && (
              <p className={a.synced} role="status">
                The group moved to {hostOf(state.hostId).name}. The album and everyone it's shared
                with are still here.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
