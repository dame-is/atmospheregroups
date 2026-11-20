import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Gust, Lockup, OpenSky, OverApps, Strip } from "@/components/foot-options/FootOptions";
import { Foot, FootBottom, FootNames, FootWord } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";
import { agentPrompt } from "@/content/prompts";
import s from "./page.module.css";

// Options for what stands at the bottom of the foot, for Dame to pick from.
// Each is the whole foot, with the option under its ways on. The notes are
// drafts. The foot at the very end is the site's own.
export const metadata: Metadata = {
  title: "The foot · Directions",
};

const OPTIONS: { id: string; name: string; note: string; foot: ReactNode }[] = [
  {
    id: "now",
    name: "The one there now",
    note: "The name as wide as the page with a cloud crossing it, with the tops of the letters and the tails of the p's no longer cut off.",
    foot: (
      <>
        <FootNames />
        <FootWord />
        <FootBottom />
      </>
    ),
  },
  {
    id: "open-sky",
    name: "1. Out under the sky",
    note: "The name stands on the horizon in paper, the way Groups does at the end of the landing page's opening, with the groups' clouds over it. The foot ends in sky and field instead of ink.",
    foot: <OpenSky />,
  },
  {
    id: "over-the-apps",
    name: "2. Groups over the apps",
    note: "No name. The groups drift across the sky over the projects that work with groups, which stand along the field. The cloud is the group and the apps are the ground it moves across.",
    foot: <OverApps />,
  },
  {
    id: "gust",
    name: "3. A gust",
    note: "The name in paper on the ink, set light. Every nine seconds a gust runs through it and each letter swells to full weight and back as it passes. With reduced motion, the gust holds still halfway across.",
    foot: <Gust />,
  },
  {
    id: "lockup",
    name: "4. The mark and the name",
    note: "The cloud and the name set together across the whole width, as they sit in the head. The two front sheets lift a little and settle. The plainest of the five.",
    foot: <Lockup />,
  },
  {
    id: "strip",
    name: "5. A strip of sky",
    note: "No big name at all. A band of sky with a few small clouds, then a paper horizon and the field, with the last line on it. The quietest of the five.",
    foot: <Strip />,
  },
];

export default function FootOptionsPage() {
  return (
    <SiteFrame>
      <Head prompt={agentPrompt("start").text} />
      <main id="content">
        <header className={`cols ${s.intro}`}>
          <h1 className="t-title">The foot</h1>
          <p className="t-lede">
            Options for what could stand at the bottom of every page in place of the name with the
            cloud blowing through it. A draft for Dame.
          </p>
          <nav aria-label="Options">
            <ul>
              {OPTIONS.map((o) => (
                <li key={o.id}>
                  <a href={`#${o.id}`}>{o.name}</a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        {OPTIONS.map((o) => (
          <section key={o.id} id={o.id} className={s.option} aria-labelledby={`${o.id}-name`}>
            <div className={`cols ${s.label}`}>
              <h2 id={`${o.id}-name`}>{o.name}</h2>
              <p>{o.note}</p>
            </div>
            <Foot>{o.foot}</Foot>
          </section>
        ))}
      </main>
      <Foot />
    </SiteFrame>
  );
}
