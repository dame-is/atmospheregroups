import type { Root } from "hast";
import { type Components, toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { ComponentProps } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Pre } from "@/components/docs/Pre";
import prose from "@/components/docs/prose.module.css";
import { HoverPrefetchLink } from "@/components/HoverPrefetchLink";
import { newTab } from "@/components/site/NewTab";
import { proposalTree } from "@/lib/proposal";

// The proposal's text (src/lib/proposal.ts), drawn with the same pieces as
// the docs' MDX (src/mdx-components.tsx): tables in a scroller and code
// blocks with a way to copy them. Links to the site's own pages, which are
// most of the lexicons' names, move within the site without loading a page,
// and links off the site open in a new tab.
const components: Partial<Components> = {
  table: (props: ComponentProps<"table">) => (
    <div className={prose.table}>
      <table {...props} />
    </div>
  ),
  pre: Pre,
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <HoverPrefetchLink href={href} {...props} />
    ) : (
      <a href={href} {...newTab(href)} {...props} />
    ),
};

function draw(root: Root) {
  return toJsxRuntime(root, { Fragment, jsx, jsxs, components });
}

// `part` splits off the text's first paragraph, which the page sets as its
// lede under the title, from the rest, which follows the page's own facts.
// Anything before that paragraph, as the README's status note is, stays at
// the head of the rest. A heading before any paragraph means there's no lede.
export async function ProposalText({ part }: { part: "lede" | "rest" }) {
  const root = await proposalTree();
  const first = root.children.findIndex(
    (n) => n.type === "element" && (n.tagName === "p" || /^h[1-6]$/.test(n.tagName)),
  );
  const lede = root.children[first];
  const opens = lede?.type === "element" && lede.tagName === "p";
  if (part === "lede") return opens ? draw({ type: "root", children: [lede] }) : null;
  const rest = opens ? root.children.filter((_, i) => i !== first) : root.children;
  return draw({ type: "root", children: rest });
}
