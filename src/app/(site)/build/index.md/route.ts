import { buildMarkdown, markdownResponse } from "@/lib/markdown";

// Start building as Markdown, at /build/index.md: the same text as the copied prompt and
// /prompt.txt.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(buildMarkdown());
}
