import Link from "next/link";
import { EXTERNAL } from "@/lib/nav";
import s from "./foot.module.css";
import { Mark } from "./Mark";

const COLUMNS = [
  {
    title: "Who it's for",
    links: [
      { href: "/app-makers/", label: "App makers" },
      { href: "/community-organizers/", label: "Community organizers" },
      { href: "/friends-and-family/", label: "Friends and family" },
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
      { href: EXTERNAL.forumThread, label: "Community forum" },
      { href: EXTERNAL.atproto, label: "atproto.com" },
    ],
  },
];

// The foot of every page: the ways on, then the name set across the whole
// width with the horizon running through it, sky over field.
export function Foot() {
  return (
    <footer className={s.foot}>
      <div className={s.top}>
        <div className={s.about}>
          <p className={s.brand}>
            <Mark />
            Open Social
          </p>
          <p>A proposed open standard for groups on atproto.</p>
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

      <p className={s.word} aria-hidden="true">
        <span>Open Social</span>
      </p>

      <div className={s.bottom}>
        <span>opensocial.group</span>
        <a href="#top">Back to the top ↑</a>
      </div>
    </footer>
  );
}
