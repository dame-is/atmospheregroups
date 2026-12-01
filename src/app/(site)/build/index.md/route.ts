import { buildMarkdown, markdownResponse } from "@/lib/markdown";

// Start building as Markdown, at /build/index.md: the same text as the prompt
// its button copies, and /prompt.txt (src/lib/markdown.ts).
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(buildMarkdown());
}
