import Link from "next/link";
import { BUILD_HREF, EXTERNAL, PUBLISHED_HREF, SPEC_HREF, SPEC_LEXICONS_HREF } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./foot.module.css";
import { Mark } from "./Mark";
import { newTab } from "./NewTab";

// The colors in the foot's color bar: the day's, whatever the hour.
const SWATCHES = [
  { name: "Ink", color: "#121211" },
  { name: "Paper", color: "#f1eee6" },
  { name: "Sky", color: "#2a5cf0" },
  { name: "Field", color: "#14864a" },
  { name: "Signal", color: "#eeb111" },
];

// The first column is the landing page's Get started, with its two ways on:
// Start building (src/content/build.ts) and reading the spec, and since
// 2026-12-01 a third, running a group host, which goes to group-host's
// repository, the open source host Start building points at. Until
// 2026-12-01 the first was Build with your agent, which opened the landing
// page at its Get started, where a button copied the agent prompt. Until
// 2026-11-24 the foot also went to the docs, which aren't part of the launch
// (docs/hosting.md). The links off the site open in a new tab (NewTab.tsx).
const COLUMNS = [
  {
    title: "Get started",
    links: [
      { href: BUILD_HREF, label: "Start building" },
      { href: SPEC_HREF, label: "Read the spec" },
      { href: EXTERNAL.groupHost, label: "Run a group host" },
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
      { href: EXTERNAL.workingGroup, label: "Working group forum" },
      { href: EXTERNAL.bluesky, label: "Bluesky" },
      { href: EXTERNAL.atproto, label: "atproto.com" },
    ],
  },
];

// The foot of every page, on ink: the ways on, and under a rule the address,
// a press sheet's color bar of the site's colors and the way back up. The
// landing page ends on it too (Liftoff.tsx), and its last way down comes
// here, by the id.
//
// Until 2026-12-01 it had two more parts. A line of the projects' names,
// "Works with groups", ran under the ways on, which already go to Projects,
// on a landing page that shows the projects just before the foot. And it
// opened out at the end under the sky, with the first five groups from the
// landing page drifting over the name on the horizon, and the field under
// that. At the end of the landing page they made four parts in a row that
// each read as an ending, so both came off.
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
                    <a href={link.href} {...newTab(link.href)}>
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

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
    </footer>
  );
}
