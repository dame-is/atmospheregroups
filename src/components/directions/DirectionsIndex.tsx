import Link from "next/link";
import s from "./DirectionsIndex.module.css";
import { DIRECTIONS } from "./list";

// The list of landing page directions: just their numbers and names, so the
// page can be sent to someone to try them. Breakout is on it twice, as 3 and
// 3b. It's the site's home for now, at /, until one is picked, and stays at
// /directions/ after that.
export function DirectionsIndex() {
  return (
    <main className={s.page}>
      <header className={s.head}>
        <p>Open Social</p>
        <h1>Landing page directions</h1>
      </header>
      <ol className={s.list}>
        {DIRECTIONS.map((d) => (
          <li key={d.slug}>
            <Link href={`/directions/${d.slug}/`}>
              <span className={s.num}>{d.num}</span>
              <span className={s.name}>{d.name}</span>
              <span className={s.arrow} aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
