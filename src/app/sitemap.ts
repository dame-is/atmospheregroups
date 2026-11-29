import type { MetadataRoute } from "next";
import { DOC_PAGES, DOCS_SHOWN } from "@/content/docs";
import { allLexicons } from "@/lib/lexicons";
import { draftLexicons, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// The site's own pages. The directions and the first pass are kept for
// reference and left out, as they're marked noindex, and so are the audience
// pages and the docs, which aren't part of the launch (docs/hosting.md), and
// the cloud maker at /cloud/, which is there for whoever finds it.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    PROPOSAL_HREF,
    PROPOSAL_LEXICONS_HREF,
    ...draftLexicons().map((l) => l.href),
    ...(DOCS_SHOWN ? DOC_PAGES.map((p) => p.href) : []),
    ...allLexicons().map((l) => l.href),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${site.url}${path}` }));
}
