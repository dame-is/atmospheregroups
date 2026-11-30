// Runs after `next build`, on the finished pages in out/.
//
// 1. On the launch build (SITE_INDEXABLE=true), takes out the docs, which
//    aren't part of the launch (DOCS_SHOWN in src/content/docs.ts), and the
//    page of share picture designs Dame is picking from
//    (src/app/share-options/). They stay in the repo and in every preview
//    build. See docs/hosting.md.
//
// 2. Builds the search index, after that, so it holds no page the launch
//    left out. Pagefind reads the docs and lexicon pages (the parts marked
//    data-pagefind-body) and writes out/pagefind/, which the search box loads
//    in the browser (src/components/docs/DocsSearch.tsx).

import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

// Take the docs out of this when DOCS_SHOWN in src/content/docs.ts is true
// again, and the share picture options when their folder goes.
const LEFT_OUT = ["out/docs", "out/share-options"];

if (process.env.SITE_INDEXABLE === "true") {
  for (const dir of LEFT_OUT) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Left out of the launch build: ${dir}`);
  }
}

execFileSync("pagefind", ["--site", "out"], { stdio: "inherit" });
