// Runs after `next build`, on the finished pages in out/.
//
// 1. Builds the search index. Pagefind reads the docs and lexicon pages (the
//    parts marked data-pagefind-body) and writes out/pagefind/, which the
//    search box loads in the browser (src/components/docs/DocsSearch.tsx).
//
// 2. On the launch build (SITE_INDEXABLE=true), takes out the pages kept for
//    reference: the design directions and the first pass. Also the audience
//    pages, which aren't part of the launch, and their old addresses under
//    /for/, which only send people on to them. They all stay in the repo and
//    in every preview build. See docs/hosting.md.

import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

execFileSync("pagefind", ["--site", "out"], { stdio: "inherit" });

const LEFT_OUT = [
  "out/directions",
  "out/first-pass",
  "out/makers",
  "out/organizers",
  "out/friends",
  "out/for",
];

if (process.env.SITE_INDEXABLE === "true") {
  for (const dir of LEFT_OUT) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Left out of the launch build: ${dir}`);
  }
}
