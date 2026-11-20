import Link from "next/link";
import type { ReactNode } from "react";
import { PROJECTS } from "@/content/projects";
import { EXTERNAL } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./foot.module.css";
import { Mark } from "./Mark";

// The colors in the foot's color bar: the day's, as the name above them uses.
const SWATCHES = [
  { name: "Ink", color: "#121211" },
  { name: "Paper", color: "#f1eee6" },
  { name: "Sky", color: "#2a5cf0" },
  { name: "Field", color: "#14864a" },
  { name: "Signal", color: "#eeb111" },
];

const COLUMNS = [
  {
    title: "Who it's for",
    links: [
      { href: "/makers/", label: "App makers" },
      { href: "/organizers/", label: "Community organizers" },
      { href: "/friends/", label: "Friends and family" },
    ],
  },
  {
    title: "The standard",
    links: [
      { href: "/docs/", label: "Docs" },
      { href: "/docs/build/", label: "Build an app" },
      { href: "/reference/lexicons/", label: "Lexicons" },
      { href: "/docs/status/", label: "Status" },
      { href: EXTERNAL.proposal, label: "The proposal on tangled" },
    ],
  },
  {
    title: "Around it",
    links: [
      { href: "/projects/", label: "Projects" },
      { href: "/docs/build/badge/", label: "The works-with badge" },
      { href: EXTERNAL.forumThread, label: "Community forum" },
      { href: EXTERNAL.atproto, label: "atproto.com" },
    ],
  },
];

// The foot of every page: the ways on, a line of the projects that use the
// standard (src/content/projects.ts), then the name set across the whole
// width with the horizon running through it, sky over field. Under it, the
// address, a press sheet's color bar of the site's colors, and the way back up.
// `children`, when given, stands in for everything under the ways on, so a
// page can try something else there (src/app/directions/foot/).
export function Foot({ children }: { children?: ReactNode }) {
  return (
    <footer className={s.foot}>
      <div className={s.top}>
        <div className={s.about}>
          <p className={s.brand}>
            <Mark />
            {site.name}
          </p>
          <p>{site.about}</p>
          <p className={s.draft}>A draft. The design and the words are still being written.</p>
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
                    <a href={link.href}>{link.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {children ?? (
        <>
          <FootNames />
          <FootWord />
          <FootBottom />
        </>
      )}
    </footer>
  );
}

// The line of projects that use the standard (src/content/projects.ts).
export function FootNames({ className }: { className?: string }) {
  return (
    <nav
      className={className ? `${s.names} ${className}` : s.names}
      aria-label="Projects that work with groups"
    >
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
  );
}

// The name as wide as the page, sky over field, with clouds crossing it.
export function FootWord() {
  return (
    <p className={s.word} aria-hidden="true">
      <span>{site.name}</span>
    </p>
  );
}

// The last line: the address, the color bar and the way back up.
export function FootBottom({ className }: { className?: string }) {
  return (
    <div className={className ? `${s.bottom} ${className}` : s.bottom}>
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
  );
}
