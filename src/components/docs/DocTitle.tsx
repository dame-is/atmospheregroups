"use client";

import { type ComponentProps, useContext } from "react";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { DocNumber } from "./DocArticle";
import prose from "./prose.module.css";

// A docs page's title, with the page's number before it (src/content/docs.ts).
// Coming from another page in the docs, the number rolls to this one from
// that one's (DocArticle.tsx). Left out of the search index, so a result is
// titled with the words alone.
export function DocTitle({ children, ...props }: ComponentProps<"h1">) {
  const { number, from } = useContext(DocNumber);
  return (
    <h1 {...props}>
      {number ? (
        <RollingNumber
          className={prose.titleNumber}
          value={number}
          from={from}
          data-pagefind-ignore="all"
        />
      ) : null}
      {children}
    </h1>
  );
}
