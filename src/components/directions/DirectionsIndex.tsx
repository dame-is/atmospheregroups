import Link from "next/link";
import { MAIN_LINKS } from "@/lib/nav";
import s from "./DirectionsIndex.module.css";
import { DIRECTIONS, EARLIER } from "./list";

// The list of landing page directions. It's the site's home for now, at /,
// until one is picked, and stays at /directions/ after that. With no site
// header here, the links at the bottom lead to the rest of the site and to
// the first pass at a landing page, from before the directions.
export function DirectionsIndex() {
  return (
    <main className={s.page}>
      <header className={s.head}>
        <p>Open Social · landing page explorations</p>
        <h1>Five directions</h1>
        <p className={s.sub}>
          Layout and approach, not copy. Each is a sketch to react to. Pick one, mix them, or throw
          them out.
        </p>
      </header>
      <ol className={s.list}>
        {DIRECTIONS.map((d) => (
          <li key={d.slug}>
            <Link href={`/directions/${d.slug}/`}>
              <span className={s.num}>{d.num.padStart(2, "0")}</span>
              <span>
                <strong>{d.name}</strong>
                <span className={s.idea}>{d.idea}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={s.earlier}>
        Earlier versions:{" "}
        {EARLIER.map((d, i) => (
          <span key={d.slug}>
            {i > 0 && ", "}
            <Link href={`/directions/${d.slug}/`}>{d.name}</Link>. {d.idea}
          </span>
        ))}
      </p>
      <nav className={s.back} aria-label="The rest of the site">
        <Link href="/first-pass/">The first pass at a landing page</Link>
        {MAIN_LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
