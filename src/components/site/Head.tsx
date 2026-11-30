"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MenuQuickStart } from "@/components/prompt/MenuQuickStart";
import { GET_STARTED, MAIN_LINKS, PUBLISHED_HREF, SPEC_HREF } from "@/lib/nav";
import { site } from "@/lib/site";
import s from "./head.module.css";
import { Mark } from "./Mark";
import { Menu } from "./Menu";
import { NEW_TAB, NewTabNote } from "./NewTab";
import { ThemeSwitch, ThemeToggle } from "./ThemeToggle";

// The running head, as on the landing page: a strip of paper over the top of
// every page, ruled off underneath like a printed manual's. The name has the
// site's tagline beside it, or under it on a phone, with the stage chip
// ("Beta") after the tagline. The section you're in is
// marked by a piece of the rule in signal mustard. On a phone the links fold
// into a menu, with the day and night switch and a button that copies the
// agent quick start (`prompt`, from src/content/prompts.ts). The menu unrolls
// from the head's rule and rolls back up into it (Menu.tsx). On a wide
// screen, after the links, Get started opens the landing page at its Get
// started, with its two ways in (GET_STARTED in src/lib/nav.ts).
export function Head({ prompt }: { prompt: string }) {
  const pathname = usePathname();

  // The published lexicons are read in the spec's frame, so Spec is marked
  // there too.
  const current = (href: string) =>
    pathname.startsWith(href) || (href === SPEC_HREF && pathname.startsWith(PUBLISHED_HREF))
      ? ("page" as const)
      : undefined;

  // On the spec, the docs and the lexicon reference, the rule under the head
  // fills as the page is read.
  const reading = [SPEC_HREF, "/docs/", "/reference/"].some((p) => pathname.startsWith(p));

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
          {site.stage ? <span className={s.stage}>{site.stage}</span> : null}
        </span>
      </Link>

      <div className={s.controls}>
        <nav className={s.nav} aria-label="Main">
          {MAIN_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(link.href)}
              {...(link.newTab ? NEW_TAB : {})}
            >
              {link.label}
              {link.newTab ? <NewTabNote /> : null}
            </Link>
          ))}
        </nav>
        <Link href={`/#${GET_STARTED.id}`} className={s.start}>
          {GET_STARTED.label}
        </Link>
        <ThemeToggle size={16} />
      </div>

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
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                {...(link.newTab ? NEW_TAB : {})}
              >
                {link.label}
                {link.newTab ? <NewTabNote /> : null}
              </Link>
            ))}
          </nav>
          <MenuQuickStart prompt={prompt} className={s.ai} />
          <ThemeSwitch className={s.switch} />
        </div>
      </Menu>
      {reading ? <ReadingRule /> : null}
    </header>
  );
}

// The rule under the head fills as the page is read: its length is how far
// down the page you are. It's set from the scroll position whenever the page
// moves or changes length, straight on the element rather than through a
// render. Not a scroll-driven animation in the stylesheet: Safari on a phone
// drew one at the right length while a finger moved the page and cut it back
// to a fraction of that when the page came to rest, so it jumped back and
// forth on every swipe.
function ReadingRule() {
  const rule = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = rule.current;
    if (!el) return;

    const draw = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const read = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${read})`;
    };

    draw();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    // The page's length changes too: another page, or fonts and code
    // coming in after it.
    const watch = new ResizeObserver(draw);
    watch.observe(document.documentElement);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
      watch.disconnect();
    };
  }, []);

  return <span ref={rule} className={s.read} aria-hidden="true" />;
}
