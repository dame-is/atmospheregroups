import type { MetadataRoute } from "next";
import { DOC_PAGES, DOCS_SHOWN } from "@/content/docs";
import { allLexicons } from "@/lib/lexicons";
import { BUILD_HREF, PUBLISHED_HREF } from "@/lib/nav";
import { draftLexicons, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Every indexable page. The docs are listed only when DOCS_SHOWN, since they're noindex otherwise.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    BUILD_HREF,
    PROPOSAL_HREF,
    PROPOSAL_LEXICONS_HREF,
    PUBLISHED_HREF,
    ...draftLexicons().map((l) => l.href),
    ...(DOCS_SHOWN ? DOC_PAGES.map((p) => p.href) : []),
    ...allLexicons().map((l) => l.href),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${site.url}${path}` }));
}
