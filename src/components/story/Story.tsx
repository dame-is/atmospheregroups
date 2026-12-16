"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Breath } from "@/components/motion/Breath";
import { Mark } from "@/components/site/Mark";
import { out } from "@/components/site/NewTab";
import { STORY_ONWARD, STORY_PAGE, STORY_SCENES } from "@/content/story";
import { BUILD_HREF, SPEC_HREF } from "@/lib/nav";
import { site } from "@/lib/site";
import { mountStory, type StoryClouds } from "./player";
import s from "./story.module.css";

// The story on a page of its own, without the site's head and foot: words and a list of scenes
// beside a phone on a wide screen, the story alone across the screen on a phone. The markup is
// fixed; player.ts draws into it and finds its parts by data-s. The paired links have no arrow.
export function Story({ clouds, specUrl }: { clouds: StoryClouds; specUrl: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!root.current) return;
    return mountStory(root.current, clouds);
  }, [clouds]);

  const first = STORY_SCENES[0];
  const arrow = (
    <span className="arrow" aria-hidden="true">
      →
    </span>
  );
  return (
    <section ref={root} className={s.stage} aria-labelledby="story-title">
      <div className={s.intro}>
        <Link href="/" className={s.home}>
          <Mark />
          {site.name}
        </Link>
        <h1 id="story-title" className={s.title}>
          <Breath>{STORY_PAGE.title}</Breath>
        </h1>
        <p className={s.lede}>{STORY_PAGE.lede}</p>
        <ol className={s.chapters}>
          {STORY_SCENES.map((scene, i) => (
            <li key={scene.id}>
              <button type="button" data-go={i} aria-current={i === 0 ? "step" : undefined}>
                <span className={s.num}>{i + 1}</span>
                {scene.title}
              </button>
            </li>
          ))}
        </ol>
        <p className={s.note}>
          {STORY_PAGE.note} Checked against the spec at commit{" "}
          <a {...out(specUrl)}>{STORY_PAGE.checked.commit.slice(0, 7)}</a> of{" "}
          {STORY_PAGE.checked.date}.
        </p>
      </div>

      <div className={s.device}>
        <div className={s.phone}>
          <div className={s.story} data-s="story">
            <div className={s.bars} data-s="bars" aria-hidden="true">
              {STORY_SCENES.map((scene) => (
                <i key={scene.id} />
              ))}
            </div>
            <div className={s.top}>
              <span className={s.count} data-s="count">
                1 of {STORY_SCENES.length}
              </span>
              <button className={s.pp} data-s="pp" type="button" aria-label="Pause">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path className={s.iPause} d="M8 5v14M16 5v14" />
                  <path className={s.iPlay} d="M8 5l11 7-11 7z" />
                </svg>
              </button>
            </div>
            <div className={s.cap} data-s="cap">
              <h2 data-s="title">{first.title}</h2>
              <p data-s="sub" aria-live="polite">
                {first.subs[0][1]}
              </p>
            </div>
            <div className={s.tap} data-s="tap" aria-hidden="true" />
            <svg
              className={s.scene}
              data-s="scene"
              role="img"
              aria-label={first.alt}
              preserveAspectRatio="none"
            />
            <p className={s.hint} data-s="hint" hidden>
              <span data-s="hint-text" />
            </p>
            <div className={s.end} data-s="end" hidden>
              <Link href="/" className={s.go}>
                <b>{STORY_ONWARD.site.title}</b>
                <small>{STORY_ONWARD.site.line}</small>
                {arrow}
              </Link>
              <div className={s.pair}>
                <Link href={BUILD_HREF}>
                  <b>{STORY_ONWARD.build.title}</b>
                  <small>{STORY_ONWARD.build.line}</small>
                </Link>
                <Link href={SPEC_HREF}>
                  <b>{STORY_ONWARD.spec.title}</b>
                  <small>{STORY_ONWARD.spec.line}</small>
                </Link>
              </div>
              <button className={s.again} data-s="again" type="button">
                <b>{STORY_ONWARD.again.title}</b>
                <small>{STORY_ONWARD.again.line}</small>
                <span className="arrow" aria-hidden="true">
                  ↺
                </span>
              </button>
              <p className={s.endNote}>{STORY_PAGE.note}</p>
            </div>
          </div>
        </div>
        <nav className={s.dock} data-s="dock" aria-label="Scenes">
          <button className={`btn ${s.step}`} data-s="back" type="button" disabled>
            <span aria-hidden="true">←</span> Back
          </button>
          <button className={s.auto} data-s="auto" type="button" role="switch" aria-checked="true">
            <span className={s.sw} aria-hidden="true" />
            Autoplay
          </button>
          <button className={`btn ${s.step}`} data-s="next" type="button">
            Next <span aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
