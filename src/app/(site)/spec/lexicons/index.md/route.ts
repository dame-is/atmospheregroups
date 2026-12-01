import { markdownResponse, specLexiconsMarkdown } from "@/lib/markdown";

// The list of the spec's lexicons as Markdown (src/lib/markdown.ts).
export const dynamic = "force-static";

export async function GET() {
  return markdownResponse(await specLexiconsMarkdown());
}
