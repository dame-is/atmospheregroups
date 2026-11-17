import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Note } from "@/components/docs/Note";
import { Pre } from "@/components/docs/Pre";
import s from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";

// Components every MDX page gets. The elements are styled by the docs'
// prose styles (src/components/docs/prose.module.css). Tables get a scroller
// so a wide one never pushes the page sideways, code blocks get a button that
// copies them, and <Note> is the aside.
const components: MDXComponents = {
  table: (props: ComponentProps<"table">) => (
    <div className={s.table}>
      <table {...props} />
    </div>
  ),
  // A page's title lets its breath out as it arrives.
  h1: ({ children, ...props }: ComponentProps<"h1">) => (
    <h1 {...props}>{typeof children === "string" ? <Breath>{children}</Breath> : children}</h1>
  ),
  pre: Pre,
  Note,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
