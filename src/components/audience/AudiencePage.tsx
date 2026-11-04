import Link from "next/link";
import { GroupBadge } from "@/components/GroupBadge";
import { Icon } from "@/components/Icon";
import { Sky } from "@/components/sky/Sky";
import { AUDIENCES, type Audience } from "@/content/audiences";
import s from "./Audience.module.css";

// One page per audience, from src/content/audiences.ts.
export function AudiencePage({ audience: a }: { audience: Audience }) {
  const others = AUDIENCES.filter((other) => other.slug !== a.slug);

  return (
    <>
      <Sky size="band" className={s[a.tone]}>
        <div className={s.hero}>
          <div>
            <p className={s.kicker}>{a.hero.eyebrow}</p>
            <h1 className={`display ${s.title}`}>{a.hero.title}</h1>
            <p className={s.lede}>{a.hero.lede}</p>
          </div>
          <div className={s.heroGroup} aria-hidden="true">
            <GroupBadge group={a.group} />
          </div>
        </div>
      </Sky>

      <section className={s.story}>
        <div className="wrap">
          <div className={`${s.head} reveal`}>
            <p className="eyebrow">An example</p>
            <h2 className={`display ${s.h2}`}>{a.story.title}</h2>
            <p className={s.intro}>{a.story.intro}</p>
          </div>
          <ol className={s.beats}>
            {a.story.beats.map((beat) => (
              <li key={beat.title} className="reveal">
                <span className={s.beatIcon}>
                  <Icon name={beat.icon} size={22} />
                </span>
                <h3>{beat.title}</h3>
                <p>{beat.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.gets}>
        <div className="wrap">
          <h2 className={`display ${s.h2} reveal`}>{a.gets.title}</h2>
          <div className={s.getGrid}>
            {a.gets.items.map((item) => (
              <div key={item.title} className={`${s.get} reveal`}>
                <Icon name={item.icon} size={24} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.start}>
        <div className="wrap">
          <h2 className={`display ${s.h2} reveal`}>Getting started</h2>
          <ol className={s.startSteps}>
            {a.start.steps.map((step) => (
              <li key={step.title} className="reveal">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.href && (
                  <Link href={step.href} className={s.stepLink}>
                    {step.link} <Icon name="arrow" size={16} />
                  </Link>
                )}
              </li>
            ))}
          </ol>
          <p className={s.note}>{a.start.note}</p>
        </div>
      </section>

      <section className={s.others}>
        <div className="wrap">
          <p className="eyebrow">Also on Open Social</p>
          <div className={s.otherGrid}>
            {others.map((other) => (
              <Link key={other.slug} href={`/for/${other.slug}/`} className={s.other}>
                <span>
                  <strong>{other.door.title}</strong>
                  <small>{other.door.text}</small>
                </span>
                <Icon name="arrow" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
