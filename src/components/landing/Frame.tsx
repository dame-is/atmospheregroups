import Link from "next/link";
import type { ReactNode } from "react";
import { StartBuilding } from "@/components/build/StartBuilding";
import { Mark } from "@/components/site/Mark";
import { Menu } from "@/components/site/Menu";
import { newTab } from "@/components/site/NewTab";
import { ThemeSwitch, ThemeToggle } from "@/components/site/ThemeToggle";
import { GET_STARTED, MAIN_LINKS } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./frame.module.css";

// The landing page's running head, with the same links as the other pages' head
// (src/components/site/Head.tsx). `href` is where the name links to; `children` sit along its
// bottom edge. On a narrow screen the links fold into a menu. `toggle` adds the theme switch,
// in the menu too on a narrow screen; `build` adds Start building to the menu; `start` adds a
// Get started button on a wide screen that scrolls to the landing page's Get started part.
export function Head({
  href,
  toggle,
  build,
  start,
  children,
}: {
  href: string;
  toggle?: boolean;
  build?: boolean;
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
            <Link key={link.href} href={link.href} {...newTab(link.href)}>
              {link.label}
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
              <Link key={link.href} href={link.href} {...newTab(link.href)}>
                {link.label}
              </Link>
            ))}
          </nav>
          {build ? <StartBuilding className={s.ai} /> : null}
          {toggle ? <ThemeSwitch className={s.switch} /> : null}
        </div>
      </Menu>
      {children}
    </header>
  );
}
