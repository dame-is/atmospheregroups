import Link from "next/link";
import type { CSSProperties } from "react";
import s from "./audiences.module.css";

// Three doors as three color fields. Each word sits condensed until you point
// at it or tab to it, then it widens to fill the field and the line behind it
// opens up. `em` is the word's width at full stretch, in em.

const DOORS = [
  {
    href: "/for/friends-and-family/",
    word: "Friends & family",
    em: 10.75,
    tone: "signal",
    line: "The book club, the family chat, the yearly trip. Keep your people together when an app changes.",
  },
  {
    href: "/for/organizers/",
    word: "Organizers",
    em: 7.48,
    tone: "field",
    line: "One list of members, roles and rules, whichever tools your volunteers use.",
  },
  {
    href: "/for/builders/",
    word: "App makers",
    em: 8.12,
    tone: "sky",
    line: "Add groups to your app without building membership from scratch. Plus, people can arrive into your app with their groups already setup.",
  },
] as const;

export function Audiences() {
  return (
    <section className={s.who} aria-labelledby="bo-who">
      <div className={s.head}>
        <h2 id="bo-who" className={s.title}>
          Three ways to start.
        </h2>
      </div>
      <ul className={s.doors}>
        {DOORS.map((d) => (
          <li key={d.href} className={s[d.tone]}>
            <Link
              href={d.href}
              className={s.door}
              style={{ "--em": d.em } as CSSProperties}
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
