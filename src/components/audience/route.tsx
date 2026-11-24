import type { Metadata } from "next";
import { type Audience, getAudience } from "@/content/audiences";
import { AudiencePage } from "./AudiencePage";

// What each audience's page.tsx needs: its title and description, and the
// page, from src/content/audiences.ts. The pages sit at the top of the site,
// at each audience's slug (/makers/ and so on).
//
// They aren't part of the launch. Nothing on the site links to them, they're
// marked noindex, and the launch build leaves them out (scripts/postbuild.mjs),
// so they're kept for previews until they come back.

function find(slug: string): Audience {
  const audience = getAudience(slug);
  if (!audience) throw new Error(`No audience "${slug}" in src/content/audiences.ts`);
  return audience;
}

export function audienceMetadata(slug: string): Metadata {
  const audience = find(slug);
  return {
    title: audience.door.title,
    description: audience.hero.lede,
    robots: { index: false, follow: false },
  };
}

export function AudienceRoute({ slug }: { slug: string }) {
  return <AudiencePage audience={find(slug)} />;
}
