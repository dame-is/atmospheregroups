"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import s from "./DirectionsBar.module.css";
import { DIRECTIONS, href, isAt } from "./list";

// A small switcher pinned to the bottom of every direction, to flip
// between them and back to the list. The list itself doesn't need it.
// Hidden for now, since Liftoff was picked: the directions' layout doesn't
// render it (src/app/directions/layout.tsx).
// The top picks come first. A rule sets the rest apart, and they're drawn a
// step quieter until you're on one. Breakout carries its two versions, Scroll
// and Autoplay, so either can be opened from anywhere.
export function DirectionsBar() {
  const pathname = usePathname();
  if (pathname === "/directions/" || pathname === "/") return null;
  return (
    <nav className={s.bar} aria-label="Design directions">
      <Link href="/directions/" className={s.home} aria-label="All directions">
        <span className={s.long}>Directions</span>
        <span className={s.short} aria-hidden="true">
          All
        </span>
      </Link>
      {DIRECTIONS.map((d, i) => {
        const here = isAt(d, pathname);
        const other = d.pick ? undefined : s.other;
        // The rule goes between the last pick and the first of the rest.
        const rule = !d.pick && DIRECTIONS[i - 1]?.pick;
        return (
          <Fragment key={d.slug}>
            {rule && <span className={s.rule} aria-hidden="true" />}
            {d.versions ? (
              // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; these are links.
              <span
                role="group"
                aria-label={d.name}
                className={`${s.group} ${other ?? ""}`}
                data-here={here || undefined}
              >
                <Link href={href(d.slug)} className={s.link} title={d.name}>
                  <span className={s.num}>{d.num}</span>
                  <span className={s.name}>{d.name}</span>
                </Link>
                {d.versions.map((v) => (
                  <Link
                    key={v.slug}
                    href={href(v.slug)}
                    className={s.version}
                    aria-current={pathname.startsWith(href(v.slug)) ? "page" : undefined}
                    aria-label={`${d.name}, ${v.name}`}
                    title={`${d.name}, ${v.name.toLowerCase()}`}
                  >
                    {v.name}
                  </Link>
                ))}
              </span>
            ) : (
              <Link
                href={href(d.slug)}
                className={`${s.link} ${other ?? ""}`}
                aria-current={here ? "page" : undefined}
                title={d.name}
              >
                <span className={s.num}>{d.num}</span>
                <span className={s.name}>{d.name}</span>
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
