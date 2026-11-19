import Link from "next/link";
import type { ReactNode } from "react";
import { MenuQuickStart } from "@/components/prompt/MenuQuickStart";
import { Mark } from "@/components/site/Mark";
import { Menu } from "@/components/site/Menu";
import { ThemeSwitch, ThemeToggle } from "@/components/site/ThemeToggle";
import { MAIN_LINKS } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./breakout.module.css";

// The frame both versions of Breakout share: the Swiss grid made visible, and
// a running head like a printed manual's.

// The twelve columns of the grid.
const COLUMNS = Array.from({ length: 12 }, (_, i) => i);

// The columns, drawn as thin rules over the whole page.
export function Grid() {
  return (
    <div className={s.grid} aria-hidden="true">
      {COLUMNS.map((c) => (
        <span key={c} />
      ))}
    </div>
  );
}

// The running head, with the same ways on as every other page's
// (src/components/site/Head.tsx). `href` is the version's own address;
// anything passed in sits along its bottom edge. The name has the site's
// tagline beside it, or under it on a phone. On a narrow screen the links
// fold into a menu. `toggle` adds the day and night switch, for a page that
// has a night to switch to: Liftoff does, Breakout doesn't. On a narrow
// screen the switch goes into the menu too, and the menu unrolls from the
// head's rule as on the other pages. `prompt` adds the agent quick start to
// the menu, as on the other pages (src/content/prompts.ts). Liftoff has it;
// the directions kept for reference don't. `tools` is anything else the page
// puts in the head, beside the links, and in the menu on a narrow screen; it's
// asked for once for each place.
export function Head({
  href,
  toggle,
  prompt,
  tools,
  children,
}: {
  href: string;
  toggle?: boolean;
  prompt?: string;
  tools?: (where: "head" | "menu") => ReactNode;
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
        </span>
      </Link>
      {tools ? <span className={s.tools}>{tools("head")}</span> : null}
      <nav className={s.nav} aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      {toggle ? (
        <span className={s.theme}>
          <ThemeToggle />
        </span>
      ) : null}
      <Menu className={s.menu}>
        <summary>
          <span className={s.open}>Menu</span>
          <span className={s.shut}>Close</span>
        </summary>
        <div className={s.sheet}>
          <nav aria-label="Main">
            {MAIN_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          {prompt ? <MenuQuickStart prompt={prompt} className={s.ai} /> : null}
          {toggle ? <ThemeSwitch className={s.switch} /> : null}
          {tools?.("menu")}
        </div>
      </Menu>
      {children}
    </header>
  );
}
