import Link from "next/link";
import type { CSSProperties } from "react";
import { Cloud } from "@/components/cloud/Cloud";
import { Icon } from "@/components/Icon";
import { Breath } from "@/components/motion/Breath";
import { MovingDay } from "@/components/directions/liftoff/MovingDay";
import { CopyPrompt } from "@/components/prompt/CopyPrompt";
import { COPY, NAME } from "@/components/prompt/words";
import { type Audience, audienceHref, WAYS_IN } from "@/content/audiences";
import { wayInPrompt } from "@/content/prompts";
import s from "./audience.module.css";
import { EveryApp } from "./EveryApp";
import { Squad } from "./Squad";

// One page per audience, from src/content/audiences.ts. It opens the way the
// door on the landing page does when you go through it: the page is the
// door's color, with its name across the top as wide as it will go. Then the
// story, told through one made-up group drawn as Liftoff draws them, what you
// get, how to start, and the other door, with the parts in between taking
// turns on paper and on ink. A page can leave the name off and
// have a picture of its own beside its title, as the app makers' does
// (Squad.tsx), and can put what you get before the story. A page can follow
// the story with the same group in one app after another, on a phone, as the
// organizers' does (EveryApp.tsx), and then with moving day, the group moving
// to another host, borrowed from the landing page (MovingDay.tsx). Each way
// in can also start with an AI
// agent: beside "Getting started", a button copies the agent quick start for
// that way in (src/content/prompts.ts).

const ON: Record<Audience["tone"], "sky" | "field" | "signal"> = {
  sky: "sky",
  field: "field",
  sunrise: "signal",
};

// The parts between the hero and the doors take turns on paper and on ink
// (.on-ink, in site.css), so no two in a row share a color on the way down:
// the hero is the door's color, and the doors after them are another. The
// same group in one app after another opens and closes on paper around its
// field, so where a page has it, the turns are counted from it. Moving day,
// after it, is on paper too, so where a page has that, they're counted from
// there.
type Part = "gets" | "story" | "apps" | "moving" | "start";

function inkedParts(a: Audience): Set<Part> {
  const order: Part[] = [
    ...(a.gets.first ? (["gets"] as const) : []),
    "story",
    ...(a.apps ? (["apps"] as const) : []),
    ...(a.moving ? (["moving"] as const) : []),
    ...(a.gets.first ? [] : (["gets"] as const)),
    "start",
  ];
  const from = Math.max(order.indexOf("moving"), order.indexOf("apps"), 0);
  return new Set(order.filter((_, i) => (i - from) % 2 !== 0));
}

export function AudiencePage({ audience: a }: { audience: Audience }) {
  // The other ways in: the other door, or both for the page without one.
  const others = WAYS_IN.some((w) => w.slug === a.slug)
    ? WAYS_IN.filter((w) => w.slug !== a.slug)
    : WAYS_IN;
  const word = { "--em": a.word.em, "--wdth": a.word.wdth, "--wght": a.word.wght } as CSSProperties;
  const quick = wayInPrompt(a.slug);
  const named = a.hero.word !== false;
  const inked = inkedParts(a);
  const tone = (part: Part, className: string) =>
    inked.has(part) ? `${className} on-ink` : className;

  const gets = (
    <section className={tone("gets", s.gets)} aria-labelledby="gets">
      <h2 id="gets" className={s.h2}>
        {a.gets.title}
      </h2>
      <ul className={s.getGrid}>
        {a.gets.items.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <>
      <header
        className={`${s.hero} ${s[a.tone]} ${named ? "" : s.bare} ${a.hero.picture ? s.pictured : ""}`}
      >
        {named ? (
          <p className={s.word} style={word} aria-hidden="true">
            {a.word.text}
          </p>
        ) : null}
        <div className={s.heroText}>
          <h1 className={s.title}>
            <Breath>{a.hero.title}</Breath>
          </h1>
          <p className={s.lede}>{a.hero.lede}</p>
        </div>
        {a.hero.picture === "squad" ? (
          <Squad className={s.heroPicture} />
        ) : (
          <figure className={s.heroCloud}>
            <Cloud
              members={a.cloud.members}
              seed={a.cloud.seed}
              on={ON[a.tone]}
              className={s.cloud}
              label={`${a.group.name}, drawn as a cloud of three sheets: its members at the back, its roles in the middle, and its account in front.`}
            />
            <figcaption>
              <span>{a.group.name}</span>
              <span className={s.figNote}>{a.group.detail}</span>
            </figcaption>
          </figure>
        )}
      </header>

      {a.gets.first ? gets : null}

      <section className={tone("story", s.story)} aria-labelledby="story">
        <div className={s.storyHead}>
          <h2 id="story" className={s.h2}>
            {a.story.title}
          </h2>
        </div>
        <ol className={s.beats}>
          {a.story.beats.map((beat, i) => (
            <li key={beat.title}>
              <span className={s.num} aria-hidden="true">
                {i + 1}
              </span>
              <h3>{beat.title}</h3>
              <p>{beat.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {a.apps ? <EveryApp apps={a.apps} group={a.group} cloud={a.cloud} /> : null}

      {a.moving ? <MovingDay next={a.gets.first ? "start" : "gets"} /> : null}

      {a.gets.first ? null : gets}

      <section className={tone("start", s.start)} aria-labelledby="start">
        <h2 id="start" className={s.h2}>
          Getting started
        </h2>
        {quick ? (
          <div className={s.quick}>
            <h3 className={s.quickTitle}>Or start with an AI agent</h3>
            <p className={s.quickText}>
              Copy a prompt and paste it into the AI app you use. {quick.blurb}
            </p>
            <div className={s.quickDo}>
              <CopyPrompt
                text={quick.text}
                className={s.quickCopy}
                keepSize
                label={COPY}
                copied={
                  <>
                    <Icon name="check" size={18} />
                    Copied. Paste it into your AI app
                  </>
                }
              >
                <Icon name="copy" size={18} />
                {NAME}
              </CopyPrompt>
              {quick.href ? (
                <Link href={quick.href} className={s.quickRead}>
                  Read it first
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
        <ol className={s.steps}>
          {a.start.steps.map((step) => (
            <li key={step.title}>
              {step.href ? (
                <Link href={step.href} className={s.step}>
                  <StepBody step={step} />
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              ) : (
                <div className={s.step}>
                  <StepBody step={step} />
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className={s.note}>{a.start.note}</p>
      </section>

      <nav className={s.doors} aria-label="Who else it's for">
        {others.map((o) => (
          <Link
            key={o.slug}
            href={audienceHref(o)}
            className={`${s.door} ${s[o.tone]}`}
            style={
              { "--em": o.word.em, "--wdth": o.word.wdth, "--wght": o.word.wght } as CSSProperties
            }
          >
            <span className={s.doorLine}>{o.door.text}</span>
            <span className={s.doorWord}>{o.door.title}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}

function StepBody({ step }: { step: Audience["start"]["steps"][number] }) {
  return (
    <span className={s.stepBody}>
      <span className={s.stepTitle}>{step.title}</span>
      <span className={s.stepText}>{step.text}</span>
    </span>
  );
}
