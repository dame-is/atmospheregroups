import { markdownResponse, specMarkdown } from "@/lib/markdown";

// The spec's page as Markdown, at /spec/index.md (src/lib/markdown.ts).
export const dynamic = "force-static";

export async function GET() {
  return markdownResponse(await specMarkdown());
}
