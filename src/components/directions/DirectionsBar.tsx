"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./DirectionsBar.module.css";
import { DIRECTIONS } from "./list";

// A small switcher pinned to the bottom of every direction, to flip
// between them and back to the site.
export function DirectionsBar() {
  const pathname = usePathname();
  return (
    <nav className={s.bar} aria-label="Design directions">
      <Link
        href="/directions/"
        className={s.home}
        aria-current={pathname === "/directions/" ? "page" : undefined}
      >
        Directions
      </Link>
      {DIRECTIONS.map((d, i) => (
        <Link
          key={d.slug}
          href={`/directions/${d.slug}/`}
          className={s.link}
          aria-current={pathname.startsWith(`/directions/${d.slug}/`) ? "page" : undefined}
          title={d.name}
        >
          <span className={s.num}>{i + 1}</span>
          <span className={s.name}>{d.name}</span>
        </Link>
      ))}
    </nav>
  );
}
