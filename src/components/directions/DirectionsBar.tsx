"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./DirectionsBar.module.css";
import { DIRECTIONS } from "./list";

// A small switcher pinned to the bottom of every direction, to flip
// between them and back to the list. The list itself doesn't need it.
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
      {DIRECTIONS.map((d) => (
        <Link
          key={d.slug}
          href={`/directions/${d.slug}/`}
          className={s.link}
          aria-current={pathname.startsWith(`/directions/${d.slug}/`) ? "page" : undefined}
          title={d.name}
        >
          <span className={s.num}>{d.num}</span>
          <span className={s.name}>
            {d.short ? (
              <>
                <span className={s.long}>{d.name}</span>
                <span className={s.short}>{d.short}</span>
              </>
            ) : (
              d.name
            )}
          </span>
        </Link>
      ))}
    </nav>
  );
}
