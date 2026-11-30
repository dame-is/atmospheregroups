"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { newTab } from "@/components/site/NewTab";
import { DOCS_CHECKED, findDoc } from "@/content/docs";
import { site } from "@/lib/site";
import s from "./docs.module.css";

const CHECKED = new Date(`${DOCS_CHECKED}T00:00:00Z`).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Under each page: where it came from, when it was last checked against the
// proposal, and the pages before and after it, with their numbers
// (src/content/docs.ts). On paper, the page's own address instead of the
// pages around it, so a printed copy says where it came from.
export function DocFoot() {
  const found = findDoc(usePathname());
  if (!found) return null;
  const { page, prev, next } = found;

  return (
    <footer className={s.docFoot}>
      <p className={s.credit}>
        {page.from ? (
          <>
            Adapted from{" "}
            <a href={page.from} {...newTab(page.from)}>
              {page.title}
            </a>{" "}
            on docs.opensocial.fyi, written by Chad Miller.
          </>
        ) : (
          <>Written for this site.</>
        )}{" "}
        Checked against the proposal and the published schemas on{" "}
        <time dateTime={DOCS_CHECKED}>{CHECKED}</time>.
      </p>
      <p className={s.address}>
        {site.url.replace(/^https?:\/\//, "")}
        {page.href}
      </p>
      <ul className={s.pager}>
        {prev ? (
          <li>
            <Link href={prev.href} className={s.prev}>
              <span className={s.pagerHint}>Before this</span>
              <span className={s.pagerTitle}>
                <span className={s.pagerNo}>{prev.number}</span>
                {prev.title}
              </span>
            </Link>
          </li>
        ) : (
          <li />
        )}
        {next ? (
          <li>
            <Link href={next.href} className={s.next}>
              <span className={s.pagerHint}>Next</span>
              <span className={s.pagerTitle}>
                <span className={s.pagerNo}>{next.number}</span>
                {next.title}
              </span>
            </Link>
          </li>
        ) : null}
      </ul>
    </footer>
  );
}
