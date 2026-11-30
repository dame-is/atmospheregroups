import type { Metadata } from "next";
import { DESIGNS, pickFor } from "@/components/share/picture";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";
import { agentPrompt } from "@/content/prompts";
import { altOf, cardFor } from "@/lib/share/cards";
import { SIZE } from "@/lib/share/fit";
import s from "./options.module.css";
import { SAMPLES } from "./samples";

// The share pictures' designs, side by side, for Dame to pick from
// (2026-11-30): each kind of page's picture in every design, drawn by the
// same code that draws the real ones (src/components/share/). It isn't part
// of the launch: nothing links here, search engines are told to leave it
// out, and the launch build takes it out (scripts/postbuild.mjs). Once a
// design is picked, this folder can go, with the designs that weren't.

export const metadata: Metadata = {
  title: "Share picture options",
  robots: { index: false, follow: false },
};

export default function ShareOptions() {
  return (
    <SiteFrame>
      <Head prompt={agentPrompt("start").text} />
      <main id="content" className={s.page}>
        <header className={s.head}>
          <h1 className={s.title}>Share picture options</h1>
          <p className={s.lede}>
            What a link to each page could show when it's shared. Every page of the launch has a
            picture of its own now, and each row here is one page drawn {DESIGNS.length} ways.
            Nothing is picked yet: the one marked as in use is a stand-in.
          </p>
        </header>

        <section className={s.designs} aria-labelledby="the-designs">
          <h2 id="the-designs">The designs</h2>
          <dl>
            {DESIGNS.map((d) => (
              <div key={d.id}>
                <dt>{d.name}</dt>
                <dd>{d.about}</dd>
              </div>
            ))}
          </dl>
        </section>

        {SAMPLES.map((sample) => {
          const card = cardFor(sample.path);
          if (!card) return null;
          return (
            <section key={sample.id} className={s.row} aria-labelledby={`for-${sample.id}`}>
              <h2 id={`for-${sample.id}`}>
                {sample.label} <span className={s.path}>{sample.path}</span>
              </h2>
              <ul className={s.pictures}>
                {DESIGNS.map((d) => (
                  <li key={d.id}>
                    <figure>
                      <a href={`/share-options/${d.id}/${sample.id}.png`}>
                        {/* biome-ignore lint/performance/noImgElement: a static build, with no image optimizer */}
                        <img
                          src={`/share-options/${d.id}/${sample.id}.png`}
                          alt={altOf(card)}
                          loading="lazy"
                          {...SIZE}
                        />
                      </a>
                      <figcaption>
                        {d.name}
                        {pickFor(card) === d.id && <span className={s.used}>In use for now</span>}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
      <Foot />
    </SiteFrame>
  );
}
