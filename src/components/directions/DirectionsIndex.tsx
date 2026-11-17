import Link from "next/link";
import s from "./DirectionsIndex.module.css";
import { DIRECTIONS, href } from "./list";

// The list of landing page directions: just their numbers and names, so the
// page can be sent to someone to try them. The top picks come first, at full
// size; the rest follow in a smaller, quieter list. Breakout has a row of its
// own with a link to each of its versions, Scroll and Autoplay. It was the
// site's home until Liftoff was picked; now it's at /directions/ only, linked
// from nowhere, to keep the directions to hand for reference.
export function DirectionsIndex() {
  const picks = DIRECTIONS.filter((d) => d.pick);
  const others = DIRECTIONS.filter((d) => !d.pick);
  return (
    <main className={s.page}>
      <header className={s.head}>
        <p>Atmospheric Groups</p>
        <h1>Landing page directions</h1>
      </header>
      <ol className={s.list}>{picks.map(row)}</ol>
      <ol className={`${s.list} ${s.others}`}>{others.map(row)}</ol>
    </main>
  );
}

function row(d: (typeof DIRECTIONS)[number]) {
  if (!d.versions) {
    return (
      <li key={d.slug}>
        <Link href={href(d.slug)} className={s.row}>
          <span className={s.num}>{d.num}</span>
          <span className={s.name}>{d.name}</span>
          <span className={s.arrow} aria-hidden="true">
            →
          </span>
        </Link>
      </li>
    );
  }
  return (
    <li key={d.slug}>
      <div className={s.row}>
        <span className={s.num}>{d.num}</span>
        <span className={s.name}>{d.name}</span>
        <span className={s.versions}>
          {d.versions.map((v) => (
            <Link
              key={v.slug}
              href={href(v.slug)}
              className={s.version}
              aria-label={`${d.name}, ${v.name}`}
            >
              {v.name}
              <span className={s.arrow} aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </span>
      </div>
    </li>
  );
}
