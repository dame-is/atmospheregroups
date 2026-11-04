import Link from "next/link";
import type { CSSProperties } from "react";
import s from "./audiences.module.css";
import shared from "./breakout.module.css";

// § 05: three doors as three color fields. Each word sits condensed until you
// point at it or tab to it, then it widens to fill the field and the line
// behind it opens up.

const DOORS = [
  {
    href: "/for/friends-and-family/",
    word: "Friends & family",
    em: 12.43,
    tone: "signal",
    line: "The book club, the family chat, the yearly trip. Keep your people together when an app changes.",
  },
  {
    href: "/for/organizers/",
    word: "Organizers",
    em: 8.94,
    tone: "field",
    line: "One list of members, roles and rules, whichever tools your volunteers use.",
  },
  {
    href: "/for/builders/",
    word: "App makers",
    em: 9.21,
    tone: "sky",
    line: "Add groups to your app without building membership from scratch. People arrive with their groups.",
  },
] as const;

export function Audiences() {
  return (
    <section className={s.who} data-section="4" aria-labelledby="bo-who">
      <div className={s.head}>
        <p className={shared.kicker}>
          <b>§ 05</b>
          <span>Who it's for</span>
        </p>
        <h2 id="bo-who" className={s.title}>
          Three ways in.
        </h2>
      </div>
      <ul className={s.doors}>
        {DOORS.map((d, i) => (
          <li key={d.href} className={s[d.tone]}>
            <Link
              href={d.href}
              className={s.door}
              style={{ "--em": d.em } as CSSProperties}
              aria-label={`${d.word}. ${d.line}`}
            >
              <span className={s.meta} aria-hidden="true">
                <span className={s.idx}>05.{i + 1}</span>
                <span className={s.path}>{d.href}</span>
              </span>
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
