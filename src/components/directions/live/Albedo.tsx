"use client";

// Albedo: a photo app. A black gallery, one big picture at a time, quiet
// captions. Albums are shared with the group's members, so the list of who
// can see them comes from the group's own account. On screen: the newest
// photo, the album, and a way to add one.

import a from "./albedo.module.css";
import { AppIcon, Icon, Scene } from "./art";
import { GroupAvatar } from "./avatar";
import { delay, Gone, Head } from "./shared";
import { GROUP, hostOf, memberTotal, person, useLive } from "./store";
import w from "./world.module.css";

export function Albedo() {
  const { state, dispatch } = useLive();
  const hero = state.photos[0];
  const by = person(state, hero.by);
  const members = memberTotal(state);
  const fresh = state.people.filter((x) => x.fresh);

  return (
    <div className={`${w.world} ${a.world}`}>
      <div className={w.shell}>
        <Head
          app="albedo"
          leaveClass={a.leave}
          brand={
            <span className={a.brand}>
              <AppIcon app="albedo" size={28} />
              <span className={a.word}>ALBEDO</span>
            </span>
          }
        />
        {state.left.albedo ? (
          <Gone app="albedo" className={a.gone} buttonClass={a.goneButton} />
        ) : (
          <div className={a.body}>
            <figure className={`${a.hero} ${w.rise}`} style={delay(0.15)}>
              <div key={hero.id} className={a.frame}>
                <Scene scene={hero.scene} />
              </div>
              <button type="button" className={a.fab} onClick={() => dispatch({ type: "photo" })}>
                <Icon name="plus" size={18} />
                Add a photo
              </button>
              <figcaption className={a.caption}>
                <span>{hero.title}</span>
                <span>{by?.you ? "Your photo" : `Photo by ${by?.name ?? "a member"}`}</span>
              </figcaption>
            </figure>

            <aside className={`${a.side} ${w.rise}`} style={delay(0.32)}>
              <p className={a.owner}>
                <GroupAvatar size={52} crop="square" />
                <span className={a.kicker}>
                  Album by
                  <br />
                  {GROUP.name}
                </span>
              </p>
              <h2 className={a.album}>Reading picnic</h2>
              <p className={a.count}>
                <b key={`p-${state.photoTotal}`} className={a.bump}>
                  {state.photoTotal}
                </b>{" "}
                photos · shared with{" "}
                <b key={`m-${members}`} className={a.bump}>
                  {members}
                </b>{" "}
                members
                {fresh.length > 0 && (
                  <>
                    , including {fresh.map((x) => x.name.split(" ")[0]).join(" and ")}{" "}
                    <span className={a.newTag}>new</span>
                  </>
                )}
              </p>
              <button type="button" className={a.add} onClick={() => dispatch({ type: "photo" })}>
                <Icon name="plus" size={18} />
                Add a photo
              </button>
              {state.moves > 0 && (
                <p className={a.synced} role="status">
                  The group moved to {hostOf(state.hostId).name}. The album and everyone it's shared
                  with are still here.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
