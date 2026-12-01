import { markdownResponse, specLexiconsMarkdown } from "@/lib/markdown";

// The list of the spec's lexicons as Markdown.
export const dynamic = "force-static";

export async function GET() {
  return markdownResponse(await specLexiconsMarkdown());
}
