import Link from "next/link";
import type { ReactNode } from "react";
import { MenuQuickStart } from "@/components/prompt/MenuQuickStart";
import { Mark } from "@/components/site/Mark";
import { Menu } from "@/components/site/Menu";
import { NEW_TAB, NewTabNote } from "@/components/site/NewTab";
import { ThemeSwitch, ThemeToggle } from "@/components/site/ThemeToggle";
import { GET_STARTED, MAIN_LINKS } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./frame.module.css";

// The landing page's running head, like a printed manual's, and the frame's
// tokens (frame.module.css). They began as Breakout's, one of the
// explorations for the landing page.

// The running head, with the same ways on as every other page's
// (src/components/site/Head.tsx). `href` is the version's own address;
// anything passed in sits along its bottom edge. The name has the site's
// tagline beside it, or under it on a phone. On a narrow screen the links
// fold into a menu. `toggle` adds the day and night switch. On a narrow
// screen the switch goes into the menu too, and the menu unrolls from the
// head's rule as on the other pages. `prompt` adds the agent quick start,
// Build with your agent, to the menu, as on the other pages
// (src/content/prompts.ts). `start` adds Get started after the links on a
// wide screen, which scrolls down to the landing page's Get started
// (GET_STARTED in src/lib/nav.ts).
export function Head({
  href,
  toggle,
  prompt,
  start,
  children,
}: {
  href: string;
  toggle?: boolean;
  prompt?: string;
  start?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className={s.head}>
      <a className={s.skip} href="#bo-top">
        Skip to content
      </a>
      <Link href={href} className={s.brand}>
        <Mark />
        <span className={s.name}>{site.name}</span>
        <span className={s.tagline}>
          {site.tagline}
          {site.version ? (
            <>
              ,<span className={s.version}> v{site.version}</span>
            </>
          ) : null}
          {site.stage ? <span className={s.stage}>{site.stage}</span> : null}
        </span>
      </Link>
      <div className={s.controls}>
        <nav className={s.nav} aria-label="Main">
          {MAIN_LINKS.map((link) => (
            <Link key={link.href} href={link.href} {...(link.newTab ? NEW_TAB : {})}>
              {link.label}
              {link.newTab ? <NewTabNote /> : null}
            </Link>
          ))}
        </nav>
        {start ? (
          <a className={s.start} href={`#${GET_STARTED.id}`}>
            {GET_STARTED.label}
          </a>
        ) : null}
        {toggle ? <ThemeToggle size={16} /> : null}
      </div>
      <Menu className={s.menu}>
        <summary>
          <span className={s.open}>Menu</span>
          <span className={s.shut}>Close</span>
        </summary>
        <div className={s.sheet}>
          <nav aria-label="Main">
            {MAIN_LINKS.map((link) => (
              <Link key={link.href} href={link.href} {...(link.newTab ? NEW_TAB : {})}>
                {link.label}
                {link.newTab ? <NewTabNote /> : null}
              </Link>
            ))}
          </nav>
          {prompt ? <MenuQuickStart prompt={prompt} className={s.ai} /> : null}
          {toggle ? <ThemeSwitch className={s.switch} /> : null}
        </div>
      </Menu>
      {children}
    </header>
  );
}
