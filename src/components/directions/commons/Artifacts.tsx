import Link from "next/link";
import type { CSSProperties } from "react";
import { AUDIENCES } from "@/content/audiences";
import { BookArt, DawnPhotoArt, RunSticker, SealArt, SkyFieldArt } from "./art";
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
      </div>
      <p className={a.posterMeta}>
        <span>Open Social</span>
        <span>Poster 01</span>
      </p>
      <h1 className={a.posterTitle}>
        Groups
        <br /> belong to
        <br /> the people
        <br /> in them.
      </h1>
      <div className={a.posterFoot}>
        <p>
          On Open Social a group has its own account and its own home on the open network. Its
          members and roles come along to any app.
        </p>
        <Link href="/docs/" className={a.posterLink} draggable={false}>
          Read the standard <Arrow />
        </Link>
      </div>
      <p className={a.posterSmall}>
        <span>A proposed open standard for groups on atproto</span>
        <span>group.opensocial.*</span>
      </p>
    </article>
  );
}

export function BookFlyer() {
  return (
    <article className={a.flyer}>
      <Pin color="pink" />
      <div className={a.flyerSheet}>
        <span className={a.flyerDot} />
        <p className={a.flyerKicker}>Riverside</p>
        <h2 className={a.flyerTitle}>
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
          Riverside Library, Room B
        </p>
        <p className={a.flyerSmall}>214 members. New faces welcome.</p>
      </div>
      <TearTabs text="Book club · Thu 7 pm" label="Riverside Book Club, Thursdays at 7 pm" />
    </article>
  );
}

export function DawnSticker() {
  return (
    <div className={a.sticker}>
      <RunSticker />
      <span className={a.visuallyHidden}>Dawn Patrol Run Club. Saturdays 6:30 am. 38 runners.</span>
    </div>
  );
}

export function RescuePoster() {
  return (
    <article className={a.rescue}>
      <Tape style={{ left: "6%", rotate: "-32deg", marginLeft: 0 }} />
      <Tape style={{ left: "auto", right: "-6%", rotate: "28deg", marginLeft: 0 }} />
      <div className={a.rescueArt}>
        <SealArt />
      </div>
      <p className={a.rescueOrg}>Harbor Wildlife Rescue</p>
      <h2 className={a.rescueTitle}>
        Volunteers
        <br />
        wanted
      </h2>
      <p className={a.rescueBody}>
        Saturday mornings at the north pier. Boots and gloves provided.
      </p>
      <p className={a.rescueCount}>
        <span>52</span> volunteers so far
      </p>
    </article>
  );
}

export function MemberCard() {
  return (
    <article className={a.member}>
      <p className={a.memberKicker}>Membership card</p>
      <h2 className={a.memberName}>Riverside Book Club</h2>
      <p className={a.memberSince}>Member since 2016</p>
      <div className={a.memberFoot}>
        <span className={a.signature}>Priya N.</span>
        <span className={a.memberNo}>No. 0047</span>
      </div>
      <span className={a.stamp}>
        Good in
        <br />
        any app
      </span>
    </article>
  );
}

export function Ticket() {
  return (
    <article className={a.ticket}>
      <div className={a.ticketMain}>
        <p className={a.ticketAdmit}>Admit one</p>
        <h2 className={a.ticketTitle}>Seal release day</h2>
        <p className={a.ticketMeta}>Harbor Wildlife Rescue · Sat 9 am · North pier</p>
      </div>
      <div className={a.ticketStub}>
        <span>No. 052</span>
      </div>
    </article>
  );
}

export function Photo() {
  return (
    <figure className={a.photo}>
      <Tape />
      <div className={a.photoPic}>
        <DawnPhotoArt />
      </div>
      <figcaption>Dawn Patrol, first run of spring</figcaption>
    </figure>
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
  organizers: "var(--yellow)",
  builders: "var(--blue)",
};

// A small riso mark on each card: a gathering, a flag, building blocks.
function CardMark({ slug }: { slug: string }) {
  const m = { mixBlendMode: "multiply" } as CSSProperties;
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={a.indexMark}>
      {slug === "friends-and-family" ? (
        <>
          <circle cx="22" cy="24" r="15" fill="#ff48b0" style={m} />
          <circle cx="38" cy="24" r="15" fill="#ffc72c" style={m} />
          <circle cx="30" cy="38" r="15" fill="#2b47cf" style={m} />
        </>
      ) : slug === "organizers" ? (
        <>
          <path d="M12 6 V56" stroke="#1c1a17" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 8 L52 20 L14 32 Z" fill="#ffc72c" style={m} />
          <path d="M14 18 L44 28 L14 38 Z" fill="#ff48b0" style={m} />
        </>
      ) : (
        <>
          <rect x="6" y="22" width="26" height="26" fill="#2b47cf" style={m} />
          <rect x="22" y="8" width="26" height="26" fill="#ff48b0" style={m} />
          <rect x="30" y="30" width="22" height="22" fill="#ffc72c" style={m} />
        </>
      )}
    </svg>
  );
}

export function AudienceCard({ slug }: { slug: string }) {
  const audience = AUDIENCES.find((x) => x.slug === slug);
  if (!audience) return null;
  return (
    <Link
      href={`/for/${audience.slug}/`}
      className={a.index}
      draggable={false}
      style={{ "--band": CARD_INK[slug] } as CSSProperties}
    >
      <Pin color={slug === "builders" ? "yellow" : slug === "organizers" ? "blue" : "green"} />
      <CardMark slug={slug} />
      <span className={a.indexFor}>For</span>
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
      <span className={a.crop} data-corner="tl" />
      <span className={a.crop} data-corner="tr" />
      <span className={a.crop} data-corner="bl" />
      <span className={a.crop} data-corner="br" />
      <header className={a.specHead}>
        <p>Spec sheet</p>
        <p className={a.specDraft}>Draft</p>
      </header>
      <h2 className={a.specTitle}>Open Social</h2>
      <p className={a.specLede}>A proposed open standard for groups on atproto.</p>
      <dl className={a.specTable}>
        <div>
          <dt>Status</dt>
          <dd>Proposed, open for comment</dd>
        </div>
        <div>
          <dt>Namespace</dt>
          <dd>group.opensocial.*</dd>
        </div>
        <div>
          <dt>Records</dt>
          <dd>declaration, membership, role, access</dd>
        </div>
        <div>
          <dt>Methods</dt>
          <dd>createInvite, listInvites</dd>
        </div>
        <div>
          <dt>Permissions</dt>
          <dd>configure</dd>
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

export function ProposedSticker() {
  return (
    <div className={a.proposed}>
      <span>
        Proposed
        <br />
        standard
      </span>
    </div>
  );
}
