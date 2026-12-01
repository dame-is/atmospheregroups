import { markdownResponse, projectsMarkdown } from "@/lib/markdown";

// The directory as Markdown, at /projects/index.md (src/lib/markdown.ts).
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(projectsMarkdown());
}
