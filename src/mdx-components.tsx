import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Note } from "@/components/docs/Note";
import { Pre } from "@/components/docs/Pre";
import s from "@/components/docs/prose.module.css";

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
  pre: Pre,
  Note,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
