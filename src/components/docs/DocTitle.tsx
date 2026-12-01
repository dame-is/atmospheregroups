"use client";

import { type ComponentProps, useContext } from "react";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { DocNumber } from "./DocArticle";
import prose from "./prose.module.css";

// A docs page's h1 with its number, which rolls from the previous page's. The number is left
// out of the search index so results show the title alone.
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
