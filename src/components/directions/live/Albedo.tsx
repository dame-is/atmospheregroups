"use client";

// Albedo: a photo app. A black gallery, one big picture at a time, quiet
// captions. Albums are shared with the group's members, so the list of who
// can see them comes from the group's own account.

import { useState } from "react";
import a from "./albedo.module.css";
import { AppIcon, Face, Icon, Scene } from "./art";
import { delay, Gone, Head } from "./shared";
import { hostOf, memberTotal, person, useLive } from "./store";
import w from "./world.module.css";

export function Albedo() {
  const { state, dispatch } = useLive();
  // A pick lasts until a new photo arrives; then the new one takes the frame.
  const [pick, setPick] = useState<{ id: string; total: number } | null>(null);
  const hero =
    (pick?.total === state.photoTotal && state.photos.find((x) => x.id === pick.id)) ||
    state.photos[0];
  const by = person(state, hero.by);
  const members = memberTotal(state);
  const credits = [...new Set(state.photos.map((x) => x.by))]
    .map((id) => person(state, id))
    .filter((x) => x !== undefined);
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
              <p className={a.kicker}>Album · Riverside Book Club</p>
              <h2 className={a.album}>Summer picnic</h2>
              <p className={a.count}>
                <b key={state.photoTotal} className={a.bump}>
                  {state.photoTotal}
                </b>{" "}
                photos · shared with{" "}
                <b key={members} className={a.bump}>
                  {members}
                </b>{" "}
                members
              </p>
              <button type="button" className={a.add} onClick={() => dispatch({ type: "photo" })}>
                <Icon name="plus" size={18} />
                Add a photo
              </button>
              <dl className={a.credits}>
                <div>
                  <dt>Photos by</dt>
                  <dd>{credits.map((x) => (x.you ? "You" : x.name)).join(", ")}</dd>
                </div>
                <div>
                  <dt>Shared with</dt>
                  <dd className={a.shared}>
                    <span className={a.faces}>
                      {state.people.slice(0, 7).map((x) => (
                        <Face key={x.id} p={x} size={26} ring="#0b0b0b" />
                      ))}
                    </span>
                    <span>
                      everyone in the group
                      {fresh.length > 0 && (
                        <>
                          , including {fresh.map((x) => x.name.split(" ")[0]).join(" and ")}{" "}
                          <span className={a.newTag}>new</span>
                        </>
                      )}
                    </span>
                  </dd>
                </div>
              </dl>
              {state.moves > 0 && (
                <p className={a.synced} role="status">
                  The group moved to {hostOf(state.hostId).name}. The album and everyone it's shared
                  with are still here.
                </p>
              )}
            </aside>

            <ol
              className={`${a.strip} ${w.rise}`}
              style={delay(0.45)}
              aria-label="Photos"
              data-noswipe=""
            >
              {state.photos.slice(0, 7).map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-label={x.title}
                    aria-pressed={x.id === hero.id}
                    onClick={() => setPick({ id: x.id, total: state.photoTotal })}
                  >
                    <Scene scene={x.scene} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
