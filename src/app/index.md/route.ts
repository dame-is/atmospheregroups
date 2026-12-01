import { homeMarkdown, markdownResponse } from "@/lib/markdown";

// The landing page as Markdown, at /index.md (src/lib/markdown.ts). Written
// once, with the rest of the static site.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(homeMarkdown());
}
