import { allLexicons } from "@/lib/lexicons";
import { markdownResponse, publishedMarkdown } from "@/lib/markdown";

// The list of the published lexicons as Markdown (src/lib/markdown.ts).
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(publishedMarkdown(allLexicons()));
}
