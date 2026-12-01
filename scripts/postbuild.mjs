// Runs after `next build` on the pages in out/. The launch build (SITE_INDEXABLE=true) drops the
// docs, which DOCS_SHOWN in src/content/docs.ts keeps back (docs/hosting.md). The search box
// (DocsSearch) is only in the docs, so Pagefind writes out/pagefind/ only when they remain.

import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

// Empty this when DOCS_SHOWN in src/content/docs.ts is true.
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
