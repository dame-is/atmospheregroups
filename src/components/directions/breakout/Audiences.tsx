import Link from "next/link";
import type { CSSProperties } from "react";
import s from "./audiences.module.css";
import { DOORS, EM, WAYS_TITLE } from "./copy";

// Two doors as two color fields, the sky over the field: app makers above,
// community organizers below. Each word sits condensed until you point at it
// or tab to it, then it opens up to fill the field and the line behind it
// shows. The doors and their wording are in copy.ts.

export function Audiences() {
  return (
    <section className={s.who} aria-labelledby="bo-who">
      <div className={s.head}>
        <h2 id="bo-who" className={s.title}>
          {WAYS_TITLE}
        </h2>
      </div>
      <ul className={s.doors}>
        {DOORS.map((d) => (
          <li key={d.href} className={s[d.tone]}>
            <Link
              href={d.href}
              className={s.door}
              style={{ "--em": EM, "--wdth": d.wdth, "--wght": d.wght } as CSSProperties}
              aria-label={`${d.word}. ${d.line}`}
            >
              <span className={s.reveal}>
                <span className={s.line}>{d.line}</span>
                <span className={s.go} aria-hidden="true">
                  Read more <span className={s.arrow}>→</span>
                </span>
              </span>
              <span className={s.word}>{d.word}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
