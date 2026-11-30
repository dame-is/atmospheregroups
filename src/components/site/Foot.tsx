import Link from "next/link";
import type { CSSProperties } from "react";
import { Cloud, cloudBox } from "@/components/cloud/Cloud";
import { PROJECTS } from "@/content/projects";
import { EXTERNAL, GET_STARTED, PUBLISHED_HREF, SPEC_HREF, SPEC_LEXICONS_HREF } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./foot.module.css";
import { Mark } from "./Mark";
import { NEW_TAB, NewTabNote } from "./NewTab";

// The colors in the foot's color bar: the day's, whatever the hour.
const SWATCHES = [
  { name: "Ink", color: "#121211" },
  { name: "Paper", color: "#f1eee6" },
  { name: "Sky", color: "#2a5cf0" },
  { name: "Field", color: "#14864a" },
  { name: "Signal", color: "#eeb111" },
];

// The first column is the landing page's Get started, with its two ways on:
// building with your agent, which opens the landing page there, and reading
// the spec. Until 2026-11-24 the foot also went to the docs, which aren't
// part of the launch (docs/hosting.md). The forum opens in a new tab
// (NewTab.tsx).
const COLUMNS: {
  title: string;
  links: { href: string; label: string; newTab?: boolean }[];
}[] = [
  {
    title: "Get started",
    links: [
      { href: `/#${GET_STARTED.id}`, label: "Build with your agent" },
      { href: SPEC_HREF, label: "Read the spec" },
    ],
  },
  {
    title: "The spec",
    links: [
      { href: SPEC_LEXICONS_HREF, label: "Its lexicons" },
      { href: PUBLISHED_HREF, label: "Published lexicons" },
      { href: EXTERNAL.proposal, label: "The spec on tangled" },
    ],
  },
  {
    title: "Around it",
    links: [
      { href: "/projects/", label: "Projects" },
      { href: EXTERNAL.workingGroup, label: "Working group forum", newTab: true },
      { href: EXTERNAL.bluesky, label: "Bluesky" },
      { href: EXTERNAL.atproto, label: "atproto.com" },
    ],
  },
];

// The groups in the sky over the name: the first five that rise out of the
// box on the landing page, in the shapes and colors they have there
// (clouds.ts), the book club biggest. `y` is how far down the sky each flies
// and `x` where along its way it starts, both 0 to 1, and `dur` how many
// seconds it takes to cross.
const GROUPS = [
  { dots: 58, seed: 40, tint: "#eeb111", y: 0.34, x: 0.38, dur: 150 },
  { dots: 30, seed: 57, tint: "#c9b8ff", y: 0.5, x: 0.7, dur: 170 },
  { dots: 36, seed: 74, tint: "#f1eee6", y: 0.1, x: 0.08, dur: 190 },
  { dots: 24, seed: 91, tint: "#93e6bb", y: 0.16, x: 0.9, dur: 210 },
  { dots: 28, seed: 108, tint: "#ffa3c9", y: 0.42, x: 0.22, dur: 230 },
].map((g) => ({
  ...g,
  // As wide as its size calls for, and as tall as its shape is for that.
  k: 1.2 * Math.sqrt(g.dots / 58),
  tall: 1 / cloudBox(g.dots, g.seed).aspect,
}));

// The foot of every page: the ways on and a line of the projects that use
// the standard (src/content/projects.ts), on ink. Then it opens out under
// the sky, as the landing page does: the groups drift over the name, which
// stands on the horizon the way Groups does there, and the field under it
// holds the address, a press sheet's color bar of the site's colors and the
// way back up. The landing page ends on it too (Liftoff.tsx), and its last
// way down comes here, by the id.
export function Foot() {
  return (
    <footer id="foot" className={s.foot}>
      <div className={s.top}>
        <div className={s.about}>
          <p className={s.brand}>
            <Mark />
            {site.name}
          </p>
          <p>{site.about}</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} className={s.col} aria-label={col.title}>
            <h2>{col.title}</h2>
            <ul>
              {col.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("/") ? (
                    <Link href={link.href}>{link.label}</Link>
                  ) : (
                    <a href={link.href} {...(link.newTab ? NEW_TAB : {})}>
                      {link.label}
                      {link.newTab ? <NewTabNote /> : null}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <nav className={s.names} aria-label="Projects that work with groups">
        <span className={s.namesLabel}>Works with groups</span>
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.name}>
              <a href={p.url} className={s.name}>
                {p.name}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/projects/" className={s.all}>
          All projects
          <span className={s.allArrow} aria-hidden="true">
            →
          </span>
        </Link>
      </nav>

      <div className={s.land}>
        <div className={s.sky}>
          <div className={s.air} aria-hidden="true">
            {GROUPS.map((g) => (
              <div
                key={g.seed}
                className={s.drift}
                style={
                  {
                    "--k": g.k,
                    "--tall": g.tall,
                    "--y": g.y,
                    "--x": g.x,
                    "--dur": `${g.dur}s`,
                  } as CSSProperties
                }
              >
                <Cloud
                  members={g.dots}
                  seed={g.seed}
                  on="sky"
                  tint={g.tint}
                  id={`foot-cloud-${g.seed}`}
                  className={s.cloud}
                />
              </div>
            ))}
          </div>
          <p className={s.word} aria-hidden="true">
            {site.name}
          </p>
        </div>

        <div className={s.field}>
          <div className={s.bottom}>
            <span>{site.domain}</span>
            <span className={s.colorbar} aria-hidden="true">
              <span className={s.swatches}>
                {SWATCHES.map((c) => (
                  <i key={c.name} title={c.name} style={{ background: c.color }} />
                ))}
              </span>
              <svg viewBox="0 0 18 18" aria-hidden="true">
                <circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" />
                <circle cx="9" cy="9" r="2.2" fill="currentColor" />
                <path d="M9 0v18M0 9h18" stroke="currentColor" fill="none" />
              </svg>
            </span>
            <a href="#top">Back to the top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
