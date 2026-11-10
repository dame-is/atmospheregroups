import Link from "next/link";
import { AUDIENCES } from "@/content/audiences";
import s from "./daylight.module.css";
import { Express } from "./Express";
import { fontVars } from "./fonts";
import { Hero } from "./Hero";
import { Outlast } from "./Outlast";
import { Owned } from "./Owned";
import { Icon } from "./parts";

// Daylight: the landing page as a before and after. It makes four claims
// about a group on Open Social, and shows each one next to the same group on
// a platform, as something to work with your hands: a line to drag, a role
// to change, a bad day to pick. The page runs from the sky at the top to the
// field at the bottom. All copy is draft, for Dame to rewrite; the four
// headings are the four things the page is there to say.

export function Daylight() {
  return (
    <main className={`${fontVars} ${s.page}`}>
      <Hero />
      <Express />
      <Owned />
      <Outlast />

      <section className={s.next} id="dl-next" aria-labelledby="dl-next-title">
        <span className={s.crest} aria-hidden="true" />
        <div className={s.nextIn}>
          <header className={s.nextHead}>
            <h2 id="dl-next-title">Come outside.</h2>
            <p>Three ways in, and the standard itself.</p>
          </header>
          <nav className={s.doors} aria-label="Who it's for">
            {AUDIENCES.map((a) => (
              <Link key={a.slug} href={`/for/${a.slug}/`} className={s.door}>
                <b>{a.door.title}</b>
                <span>{a.door.text}</span>
                <span className={s.doorGo}>
                  {a.slug === "builders" ? "Build with it" : "See how it works"}
                  <Icon name="arrow" size={17} />
                </span>
              </Link>
            ))}
          </nav>
          <nav className={s.standard} aria-label="The standard">
            <Link href="/docs/">
              Read the docs
              <Icon name="arrow" size={18} />
            </Link>
            <Link href="/reference/lexicons/">
              Browse the lexicons
              <Icon name="arrow" size={18} />
            </Link>
          </nav>
          <p className={s.colophon}>
            Open Social is a proposed open standard for groups on atproto. FriendCorp and every
            group, app and person on this page are made up. Draft copy.
          </p>
        </div>
      </section>
    </main>
  );
}
