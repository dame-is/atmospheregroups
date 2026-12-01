import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { BadgeHtml, Badges } from "@/components/docs/Badges";
import { DocTitle } from "@/components/docs/DocTitle";
import { Note } from "@/components/docs/Note";
import { Pre } from "@/components/docs/Pre";
import s from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";
import { newTab } from "@/components/site/NewTab";

// Components every MDX page gets, styled by prose.module.css. Tables get a scroller so a wide one
// never pushes the page sideways, code blocks a copy button, and <Note> is the aside. <Badges />
// and <BadgeHtml /> show the works-with badge and its HTML. Links off the site open in a new tab.
const components: MDXComponents = {
  table: (props: ComponentProps<"table">) => (
    <div className={s.table}>
      <table {...props} />
    </div>
  ),
  // A plain-text title gets the Breath animation; DocTitle puts the page's number before it.
  h1: ({ children, ...props }: ComponentProps<"h1">) => (
    <DocTitle {...props}>
      {typeof children === "string" ? <Breath>{children}</Breath> : children}
    </DocTitle>
  ),
  a: ({ href = "", ...props }: ComponentProps<"a">) => (
    <a href={href} {...newTab(href)} {...props} />
  ),
  pre: Pre,
  Note,
  Badges,
  BadgeHtml,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
