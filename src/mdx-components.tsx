import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { BadgeHtml, Badges } from "@/components/docs/Badges";
import { DocTitle } from "@/components/docs/DocTitle";
import { Note } from "@/components/docs/Note";
import { Pre } from "@/components/docs/Pre";
import s from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";
import { AgentPrompt } from "@/components/prompt/AgentPrompt";

// Components every MDX page gets. The elements are styled by the docs'
// prose styles (src/components/docs/prose.module.css). Tables get a scroller
// so a wide one never pushes the page sideways, code blocks get a button that
// copies them, and <Note> is the aside. <AgentPrompt> shows one of the agent
// quick start's prompts with a button that copies it (/docs/quick-start/).
// <Badges /> and <BadgeHtml /> show the works-with badge and the HTML for it
// (/docs/build/badge/).
const components: MDXComponents = {
  table: (props: ComponentProps<"table">) => (
    <div className={s.table}>
      <table {...props} />
    </div>
  ),
  // A page's title lets its breath out as it arrives, after its number
  // (src/components/docs/DocTitle.tsx).
  h1: ({ children, ...props }: ComponentProps<"h1">) => (
    <DocTitle {...props}>
      {typeof children === "string" ? <Breath>{children}</Breath> : children}
    </DocTitle>
  ),
  pre: Pre,
  Note,
  AgentPrompt,
  Badges,
  BadgeHtml,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
