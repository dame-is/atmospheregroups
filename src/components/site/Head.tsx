"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuQuickStart } from "@/components/prompt/MenuQuickStart";
import { MAIN_LINKS } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./head.module.css";
import { Mark } from "./Mark";
import { Menu } from "./Menu";
import { ThemeSwitch, ThemeToggle } from "./ThemeToggle";

// The running head, as on the landing page: a strip of paper over the top of
// every page, ruled off underneath like a printed manual's. The name has the
// site's tagline beside it, or under it on a phone. The section you're in is
// marked by a piece of the rule in signal mustard. On a phone the links fold
// into a menu, with the day and night switch and a button that copies the
// agent quick start (`prompt`, from src/content/prompts.ts). The menu unrolls
// from the head's rule and rolls back up into it (Menu.tsx).
export function Head({ prompt }: { prompt: string }) {
  const pathname = usePathname();

  // The lexicon reference is part of the docs, so Docs is marked there too.
  const current = (href: string) =>
    pathname.startsWith(href) || (href === "/docs/" && pathname.startsWith("/reference/"))
      ? ("page" as const)
      : undefined;

  // On the docs and the lexicon reference, the rule under the head fills as
  // the page is read.
  const reading = pathname.startsWith("/docs/") || pathname.startsWith("/reference/");

  return (
    <header className={s.head}>
      <Link href="/" className={s.brand}>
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

      <nav className={s.nav} aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={current(link.href)}>
            {link.label}
          </Link>
        ))}
      </nav>

      <div className={s.end}>
        <ThemeToggle />
        <Menu className={s.menu}>
          <summary>
            <span className={s.open}>Menu</span>
            <span className={s.shut}>Close</span>
          </summary>
          <div className={s.sheet}>
            <nav aria-label="Main">
              <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                Home
              </Link>
              {MAIN_LINKS.map((link) => (
                <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <MenuQuickStart prompt={prompt} className={s.ai} />
            <ThemeSwitch className={s.switch} />
          </div>
        </Menu>
      </div>
      {reading ? <span className={s.read} aria-hidden="true" /> : null}
    </header>
  );
}
