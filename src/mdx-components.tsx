import type { MDXComponents } from "mdx/types";

// Components every MDX page gets. Empty until there's a design to apply:
// MDX renders plain HTML elements, styled by src/app/globals.css.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
