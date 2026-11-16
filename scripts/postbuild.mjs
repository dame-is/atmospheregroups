// Runs after `next build`, on the finished pages in out/.
//
// 1. Builds the search index. Pagefind reads the docs and lexicon pages (the
//    parts marked data-pagefind-body) and writes out/pagefind/, which the
//    search box loads in the browser (src/components/docs/DocsSearch.tsx).
//
// 2. On the launch build (SITE_INDEXABLE=true), takes out the pages kept for
//    reference: the design directions and the first pass. They stay in the
//    repo and in every preview build. See docs/hosting.md.

import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

execFileSync("pagefind", ["--site", "out"], { stdio: "inherit" });

if (process.env.SITE_INDEXABLE === "true") {
  for (const dir of ["out/directions", "out/first-pass"]) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Left out of the launch build: ${dir}`);
  }
}
