import Link from "next/link";
import type { CSSProperties } from "react";
import { AUDIENCES } from "@/content/audiences";
import { BookArt, CoffeeArt, RunSticker, SkyFieldArt } from "./art";
import a from "./artifacts.module.css";
import { Pin, Tape } from "./Board";
import { TearTabs } from "./TearTabs";

// The printed things on the boards. Each one is its own little piece of
// design, the way the groups that made them would want them. Copy is draft.

export function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={a.arrow}>
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

export function Poster() {
  return (
    <article className={a.poster}>
      <div className={a.posterArt}>
        <SkyFieldArt />
        <h1 className={a.posterTitle}>
          Groups
          <br /> belong to
          <br /> the people
          <br /> in them.
        </h1>
      </div>
      <div className={a.posterFoot}>
        <p>
          On Open Social a group has its own account and its own home on the open network. Its
          members and roles come along to any app.
        </p>
        <Link href="/docs/" className={a.posterLink} draggable={false}>
          Read the standard <Arrow />
        </Link>
      </div>
      <p className={a.posterSmall}>A proposed open standard for groups on atproto</p>
    </article>
  );
}

export function BookFlyer() {
  return (
    <article className={a.flyer}>
      <Pin color="pink" />
      <div className={a.flyerSheet}>
        <span className={a.flyerDot} />
        <h2 className={a.flyerTitle}>
          <span>Overdue</span>
          Book
          <br />
          Club
        </h2>
        <div className={a.flyerArt}>
          <BookArt />
        </div>
        <p className={a.flyerWhen}>
          Thursdays, 7 pm
          <br />
          Oak Hill Library, Room B
        </p>
        <p className={a.flyerSmall}>214 members. New faces welcome.</p>
      </div>
      <TearTabs text="Thursdays, 7 pm" label="Overdue Book Club, Thursdays at 7 pm" />
    </article>
  );
}

export function DawnSticker() {
  return (
    <div className={a.sticker}>
      <RunSticker />
      <span className={a.visuallyHidden}>Austin Run Club</span>
    </div>
  );
}

export function OpenMicPoster() {
  return (
    <article className={a.mic}>
      <Tape style={{ left: "6%", rotate: "-32deg", marginLeft: 0 }} />
      <Tape style={{ left: "auto", right: "-6%", rotate: "28deg", marginLeft: 0 }} />
      <div className={a.micArt}>
        <CoffeeArt />
      </div>
      <p className={a.micOrg}>Matchbox Coffee Shop</p>
      <h2 className={a.micTitle}>
        Open mic
        <br />
        night
      </h2>
      <p className={a.micBody}>Thursdays at 8. Sign up at the counter. Bring a song or a poem.</p>
    </article>
  );
}

export function MemberCard() {
  return (
    <article className={a.member}>
      <h2 className={a.memberName}>Overdue Book Club</h2>
      <p className={a.memberSince}>Member since 2016</p>
      <span className={a.signature}>Priya N.</span>
      <span className={a.stamp}>Good in any app</span>
    </article>
  );
}

export function Note() {
  return (
    <article className={a.note}>
      <Tape className={a.washi} />
      <p>
        We moved the club!
        <br />
        Same people, same Thursdays.
        <br />
        Use whatever app you like.
        <br />
        <span className={a.noteSign}>Maya</span>
      </p>
    </article>
  );
}

const CARD_INK: Record<string, string> = {
  "friends-and-family": "var(--pink)",
  "community-organizers": "var(--yellow)",
  "app-makers": "var(--blue)",
};

const CARD_PIN: Record<string, string> = {
  "friends-and-family": "green",
  "community-organizers": "blue",
  "app-makers": "yellow",
};

export function AudienceCard({ slug }: { slug: string }) {
  const audience = AUDIENCES.find((x) => x.slug === slug);
  if (!audience) return null;
  return (
    <Link
      href={`/${audience.slug}/`}
      className={a.index}
      draggable={false}
      style={{ "--band": CARD_INK[slug] } as CSSProperties}
    >
      <Pin color={CARD_PIN[slug]} />
      <span className={a.indexTitle}>{audience.door.title}</span>
      <span className={a.indexText}>{audience.door.text}</span>
      <span className={a.indexGo}>
        Read on <Arrow />
      </span>
    </Link>
  );
}

export function SpecSheet() {
  return (
    <article className={a.spec}>
      <Pin color="blue" style={{ left: "12%" }} />
      <Pin color="blue" style={{ left: "88%" }} />
      <h2 className={a.specTitle}>Open Social</h2>
      <p className={a.specLede}>A proposed open standard for groups on atproto.</p>
      <dl className={a.specTable}>
        <div>
          <dt>Status</dt>
          <dd>Proposed, open for comment</dd>
        </div>
        <div>
          <dt>Namespace</dt>
          <dd>
            <code>group.opensocial.*</code>
          </dd>
        </div>
        <div>
          <dt>Records</dt>
          <dd>
            <code>declaration</code>, <code>membership</code>, <code>role</code>,{" "}
            <code>access</code>
          </dd>
        </div>
        <div>
          <dt>Methods</dt>
          <dd>
            <code>createInvite</code>, <code>listInvites</code>
          </dd>
        </div>
        <div>
          <dt>Permissions</dt>
          <dd>
            <code>configure</code>
          </dd>
        </div>
      </dl>
      <div className={a.specLinks}>
        <Link href="/docs/" draggable={false}>
          Read the docs <Arrow />
        </Link>
        <Link href="/reference/lexicons/" draggable={false}>
          Browse the lexicons <Arrow />
        </Link>
      </div>
    </article>
  );
}

export function PostIt() {
  return (
    <div className={a.postit}>
      <p>
        Proposed, not final.
        <br />
        Tell us what&apos;s missing.
      </p>
    </div>
  );
}
