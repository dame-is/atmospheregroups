import s from "./atlas.module.css";
import { gridRef, HARBORS, PLOTS, type Pt, ROADS, TOWNS, TRAILHEADS } from "./geo";

// The reverse side of the sheet: every place on the map in one alphabetical
// index, with its grid square. Each entry flies the map back to its stop.
export function Gazetteer({ summit }: { summit: Pt }) {
  const rows: { name: string; kind: string; at: Pt; stop: string }[] = [
    ...PLOTS.map((p) => ({ name: p.name, kind: "Walled garden", at: p.label, stop: "gardens" })),
    { name: "Open country", kind: "The open network", at: [840, 960] as Pt, stop: "country" },
    ...TOWNS.map((t) => ({
      name: t.name,
      kind: `Group, ${t.pop} ${t.noun}`,
      at: t.at,
      stop: t.id === "books" ? "roads" : "towns",
    })),
    ...ROADS.map((r) => ({ name: r.name, kind: "An app", at: r.pts[2], stop: "roads" })),
    ...HARBORS.map((h) => ({ name: h.name, kind: "Harbor, a host", at: h.at, stop: "harbors" })),
    { name: "Firehose Bay", kind: "Water", at: [2190, 1400] as Pt, stop: "harbors" },
    { name: "Relay River", kind: "Water", at: [1380, 730] as Pt, stop: "roads" },
    ...TRAILHEADS.map((t) => ({
      name: `${t.name} trailhead`,
      kind: "A way in",
      at: t.at,
      stop: "trailheads",
    })),
    { name: "Lexicon Peak", kind: "Survey mark, the standard", at: summit, stop: "standard" },
  ].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section id="atlas-index" className={s.index} aria-labelledby="atlas-index-title">
      <div className={s.indexInner}>
        <header className={s.indexHead}>
          <p className={s.kicker}>Reverse side · Index</p>
          <h2 id="atlas-index-title">Every place on this sheet</h2>
          <p>Pick one to fly back to it. All of them are made up.</p>
        </header>
        <ol className={s.gazetteer}>
          {rows.map((r) => (
            <li key={r.name}>
              <a href={`#stop-${r.stop}`} data-stop={r.stop}>
                <span className={s.gzName}>{r.name}</span>
                <span className={s.gzLeader} aria-hidden="true" />
                <span className={s.gzKind}>{r.kind}</span>
                <span className={s.gzGrid}>{gridRef(r.at)}</span>
              </a>
            </li>
          ))}
        </ol>

        <div className={s.ways}>
          <p className={s.kicker}>Ways in</p>
          <ul>
            {TRAILHEADS.map((t) => (
              <li key={t.id}>
                <a href={t.href}>
                  <span className={s.wayName}>{t.name}</span>
                  <span className={s.wayNote}>{t.note}</span>
                  <span className={s.wayArrow} aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a href="/docs/">
                <span className={s.wayName}>The standard</span>
                <span className={s.wayNote}>Read the proposal and how to build on it.</span>
                <span className={s.wayArrow} aria-hidden="true">
                  →
                </span>
              </a>
            </li>
            <li>
              <a href="/reference/lexicons/">
                <span className={s.wayName}>Lexicons</span>
                <span className={s.wayNote}>The records and methods, one by one.</span>
                <span className={s.wayArrow} aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          </ul>
        </div>

        <p className={s.colophon}>
          Draft copy for review. The land is generated from noise when the site is built.
          FriendCorp, Huddleworks, Plaza Inc. and every group on this map are fictional.
        </p>
      </div>
    </section>
  );
}
