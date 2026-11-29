// Runs after `next build`, on the finished pages in out/.
//
// 1. On the launch build (SITE_INDEXABLE=true), takes out the pages kept for
//    reference: the design directions and the first pass. Also the audience
//    pages, which aren't part of the launch, and their old addresses under
//    /for/, which only send people on to them, and the docs, which aren't
//    part of it either (DOCS_SHOWN in src/content/docs.ts), and the cloud
//    maker at /cloud/, a first version that hasn't been looked over. They all
//    stay in the repo and in every preview build. See docs/hosting.md.
//
// 2. Builds the search index, after that, so it holds no page the launch
//    left out. Pagefind reads the docs and lexicon pages (the parts marked
//    data-pagefind-body) and writes out/pagefind/, which the search box loads
//    in the browser (src/components/docs/DocsSearch.tsx).

import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

const LEFT_OUT = [
  "out/directions",
  "out/first-pass",
  "out/makers",
  "out/organizers",
  "out/friends",
  "out/for",
  // Take this out when DOCS_SHOWN in src/content/docs.ts is true again.
  "out/docs",
  // The cloud maker, until Dame has looked it over. Take this out to put it
  // on the site, still unlinked.
  "out/cloud",
];

if (process.env.SITE_INDEXABLE === "true") {
  for (const dir of LEFT_OUT) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Left out of the launch build: ${dir}`);
  }
}

execFileSync("pagefind", ["--site", "out"], { stdio: "inherit" });
