// The landing page, top to bottom. The story follows the atmosphere.online
// tour: groups stuck indoors in someone else's app, then out under open sky.
// Draft copy, for Dame to rewrite.

import Link from "next/link";
import type { CSSProperties } from "react";
import { GroupBadge } from "@/components/GroupBadge";
import { Icon, type IconName } from "@/components/Icon";
import { Sky } from "@/components/sky/Sky";
import { AUDIENCES } from "@/content/audiences";
import { BOOK_CLUB, COFFEE_SHOP, RUN_CLUB } from "@/content/groups";
import { PROJECTS } from "@/content/projects";
import { EXTERNAL } from "@/lib/nav";
import s from "./Landing.module.css";

export function Hero() {
  return (
    <Sky size="hero" ground="var(--indoor)" className={s.heroSky}>
      <div className={s.heroCopy}>
        <p className={s.kicker}>An open standard for groups on the atmosphere</p>
        <h1 className={`display ${s.heroTitle}`}>
          Your group belongs <em>out in the open.</em>
        </h1>
        <p className={s.heroLede}>
          Open Social gives your group a home of its own on the atmosphere, the open network Bluesky
          runs on. The group keeps its name, its members and their roles in every app that supports
          the standard.
        </p>
        <div className={s.heroActions}>
          <a className="button button-primary" href="#doors">
            Find your way in
          </a>
          <Link className="button button-ghost" href="/docs/">
            Read the standard
          </Link>
        </div>
      </div>
      <div className={s.heroGroups} aria-hidden="true">
        <GroupBadge group={BOOK_CLUB} className={s.float1} />
        <GroupBadge group={RUN_CLUB} className={s.float2} />
        <GroupBadge group={COFFEE_SHOP} className={s.float3} />
      </div>
    </Sky>
  );
}

export function Indoors() {
  return (
    <section className={s.indoors} id="today">
      <div className={`wrap ${s.split}`}>
        <div className={`${s.copy} reveal`}>
          <p className="eyebrow">Groups today</p>
          <h2 className={`display ${s.h2}`}>You've seen how this goes.</h2>
          <p>
            You pick a name on an app, start a group there, and it grows. Then the app changes: ads
            in the chat, posts nobody sees unless you pay, new owners with new rules.
          </p>
          <p>
            Leaving would mean a new name, tracking everyone down again, and years of photos left
            behind. So you stay.
          </p>
        </div>
        <figure className={`${s.room} reveal`}>
          <div className={s.blinds} aria-hidden="true" />
          <div className={s.fc}>
            <div className={s.fcBar}>
              <span className={s.fcLogo}>FriendCorp</span>
              <span className={s.fcDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className={s.fcGroup}>
              <span className={s.fcAvatar} aria-hidden="true">
                NB
              </span>
              <span>
                <strong>Night Owls Book Club</strong>
                <small>Member since 2016 · 214 members · 9 years of photos</small>
              </span>
            </div>
            <ul className={s.fcNotices}>
              <li>Ads are coming to your group chat</li>
              <li>Only 6% of members saw your post. Boost it for $4.99?</li>
              <li>New owners, new rules</li>
            </ul>
            <div className={s.fcDialog}>
              <strong>Leave FriendCorp?</strong>
              <p>You'll leave behind</p>
              <ul>
                <li>Your name and your profile</li>
                <li>The 214 people in Night Owls Book Club</li>
                <li>9 years of photos and posts</li>
              </ul>
              <div className={s.fcButtons} aria-hidden="true">
                <span className={s.fcStay}>Stay</span>
                <span>Leave anyway</span>
              </div>
            </div>
          </div>
          <figcaption className="visually-hidden">
            An imagined app called FriendCorp, asking whether you really want to leave and listing
            what you'd lose.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Outdoors() {
  return (
    <section className={s.outdoors}>
      <div className={`wrap ${s.split} ${s.splitFlip}`}>
        <div className={`${s.copy} reveal`}>
          <p className="eyebrow">On the atmosphere</p>
          <h2 className={`display ${s.h2}`}>Here, you can just leave.</h2>
          <p>
            Your name, your people and everything you post are kept on your server, not inside an
            app. If an app goes downhill, open another one and it's all still there, groups
            included.
          </p>
        </div>
        <figure className={`${s.switch} reveal`}>
          <div className={s.oldApp}>
            <span>Your old app</span>
            <small>went downhill</small>
          </div>
          <div className={s.switchArrow} aria-hidden="true">
            <Icon name="arrow" size={22} />
          </div>
          <div className={s.newApp}>
            <span className={s.newAppTitle}>Any other app</span>
            <p>Coming with you</p>
            <ul>
              <li>
                <Icon name="check" size={18} />
                Your name, <code>@you.bsky.social</code>
              </li>
              <li>
                <Icon name="check" size={18} />
                The 214 people in Night Owls Book Club
              </li>
              <li>
                <Icon name="check" size={18} />9 years of photos and posts
              </li>
            </ul>
            <small>Kept on your server, not in the app</small>
          </div>
        </figure>
      </div>
    </section>
  );
}

const ORBIT: { icon: IconName; label: string; angle: number }[] = [
  { icon: "book", label: "Reading app", angle: -90 },
  { icon: "calendar", label: "Calendar", angle: -18 },
  { icon: "photo", label: "Photos", angle: 54 },
  { icon: "chat", label: "Group chat", angle: 126 },
  { icon: "globe", label: "Your own site", angle: 198 },
];

export function HowItWorks() {
  return (
    <section className={s.how}>
      <div className={`wrap ${s.howGrid}`}>
        <div className="reveal">
          <p className="eyebrow">How it works</p>
          <h2 className={`display ${s.h2}`}>Make the group once. Bring it to every app.</h2>
          <ol className={s.steps}>
            <li>
              <h3>The group gets its own account</h3>
              <p>
                Like a person on the atmosphere, a group has a name, a handle and a home server of
                its own. No single app owns it.
              </p>
            </li>
            <li>
              <h3>Members come as themselves</h3>
              <p>
                Everyone joins with the account they already use, on Bluesky or anywhere else on the
                atmosphere.
              </p>
            </li>
            <li>
              <h3>Apps come to the group</h3>
              <p>
                An app that supports Open Social can show the group, its members and their roles.
                Start in one app and the group is already there in the next. Posts and photos show
                up in any app that reads that kind of content.
              </p>
            </li>
          </ol>
        </div>
        <div className={`${s.orbit} reveal`} aria-hidden="true">
          <svg className={s.orbitLines} viewBox="-200 -200 400 400" aria-hidden="true">
            <circle r="150" className={s.orbitRing} />
            {ORBIT.map((app) => {
              const rad = (app.angle * Math.PI) / 180;
              return (
                <line
                  key={app.label}
                  x1="0"
                  y1="0"
                  x2={(Math.cos(rad) * 150).toFixed(1)}
                  y2={(Math.sin(rad) * 150).toFixed(1)}
                  className={s.orbitLine}
                />
              );
            })}
          </svg>
          <div className={s.orbitCenter}>
            <GroupBadge group={BOOK_CLUB} />
          </div>
          {ORBIT.map((app) => (
            <div
              key={app.label}
              className={s.orbitApp}
              style={{ "--angle": `${app.angle}deg` } as CSSProperties}
            >
              <Icon name={app.icon} size={20} />
              <span>{app.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Doors() {
  return (
    <section className={s.doors} id="doors">
      <div className="wrap">
        <div className={`${s.sectionHead} reveal`}>
          <p className="eyebrow">Who it's for</p>
          <h2 className={`display ${s.h2}`}>Find your way in.</h2>
        </div>
        <div className={s.doorGrid}>
          {AUDIENCES.map((a) => (
            <Link
              key={a.slug}
              href={`/for/${a.slug}/`}
              className={`${s.door} reveal`}
              data-tone={a.tone}
            >
              <div className={s.doorScene}>
                <GroupBadge group={a.group} />
              </div>
              <div className={s.doorBody}>
                <h3>{a.door.title}</h3>
                <p>{a.door.text}</p>
                <span className={s.doorMore}>
                  See how it works <Icon name="arrow" size={18} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectsPreview() {
  return (
    <section className={s.projects}>
      <div className="wrap">
        <div className={`${s.sectionHead} ${s.sectionHeadRow} reveal`}>
          <div>
            <p className="eyebrow">Projects</p>
            <h2 className={`display ${s.h2}`}>Already using Open Social</h2>
          </div>
          <Link href="/projects/" className="button button-outline">
            All projects <Icon name="arrow" size={18} />
          </Link>
        </div>
        <div className={s.projectGrid}>
          {PROJECTS.slice(0, 3).map((p) => (
            <a key={p.name} href={p.url} className={`${s.project} reveal`}>
              <span className={s.projectKind}>{p.kind}</span>
              <h3>{p.name}</h3>
              <p>{p.summary}</p>
            </a>
          ))}
        </div>
        <p className={s.draftNote}>Draft picks. The team will choose what to feature.</p>
      </div>
    </section>
  );
}

const LEXICONS = [
  ["group.opensocial.declaration", "Marks an account as a group"],
  ["group.opensocial.members", "The space for roles and who holds them"],
  ["group.opensocial.membership", "Gives a member their roles"],
  ["group.opensocial.role", "Declares that a role exists"],
  ["group.opensocial.access", "Who may read a space"],
];

export function Standard() {
  return (
    <section className={s.standard}>
      <div className={`wrap ${s.standardGrid}`}>
        <div className="reveal">
          <p className="eyebrow">The standard</p>
          <h2 className={`display ${s.h2}`}>A proposal anyone can build on.</h2>
          <p>
            Open Social is a proposed standard for groups on atproto, the protocol behind Bluesky.
            It describes a group's account, its members and roles, and the spaces only members can
            read. Any app can support it, and anyone can run a host.
          </p>
          <div className={s.standardLinks}>
            <Link className="button button-ink" href="/docs/">
              Read the docs
            </Link>
            <Link className="button button-outline" href="/reference/lexicons/">
              Browse the lexicons
            </Link>
            <a className={s.textLink} href={EXTERNAL.proposal}>
              The proposal on tangled <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
        <div className={`${s.lexStack} reveal`}>
          {LEXICONS.map(([nsid, text]) => (
            <div key={nsid} className={s.lex}>
              <code>{nsid}</code>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <Sky size="band" ground="#04110d" className={s.dusk}>
      <div className={s.closing}>
        <h2 className={`display ${s.closingTitle}`}>Bring your group outside.</h2>
        <div className={s.heroActions}>
          {AUDIENCES.map((a) => (
            <Link
              key={a.slug}
              href={`/for/${a.slug}/`}
              className={`button ${a.slug === "friends-and-family" ? "button-primary" : "button-ghost"}`}
            >
              {a.door.title}
            </Link>
          ))}
        </div>
      </div>
    </Sky>
  );
}
