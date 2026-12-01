// Runs after `next build`, on the finished pages in out/.
//
// 1. On the launch build (SITE_INDEXABLE=true), takes out the docs, which
//    aren't part of the launch (DOCS_SHOWN in src/content/docs.ts). They
//    stay in the repo and in every preview build. See docs/hosting.md.
//
// 2. Builds the search index only when the docs are still there, since the
//    one search box is at the head of their contents. Pagefind reads the docs
//    and lexicon pages (the parts marked data-pagefind-body) and writes
//    out/pagefind/, which the search box loads in the browser
//    (src/components/docs/DocsSearch.tsx).

import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

// Take this out when DOCS_SHOWN in src/content/docs.ts is true again.
const LEFT_OUT = ["out/docs"];

if (process.env.SITE_INDEXABLE === "true") {
  for (const dir of LEFT_OUT) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Left out of the launch build: ${dir}`);
  }
}

if (existsSync("out/docs")) {
  execFileSync("pagefind", ["--site", "out"], { stdio: "inherit" });
} else {
  console.log("No docs in this build, so no search index.");
}
