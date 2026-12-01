import { homeMarkdown, markdownResponse } from "@/lib/markdown";

// The landing page as Markdown, at /index.md.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(homeMarkdown());
}
