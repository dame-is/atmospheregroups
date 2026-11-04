import Link from "next/link";
import { DIRECTIONS } from "@/components/directions/list";
import s from "./directions.module.css";

export default function DirectionsIndex() {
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
        {DIRECTIONS.map((d, i) => (
          <li key={d.slug}>
            <Link href={`/directions/${d.slug}/`}>
              <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <strong>{d.name}</strong>
                <span className={s.idea}>{d.idea}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={s.back}>
        <Link href="/">Back to the current site</Link>
      </p>
    </main>
  );
}
