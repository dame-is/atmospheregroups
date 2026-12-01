import { allLexicons } from "@/lib/lexicons";
import { markdownResponse, publishedMarkdown } from "@/lib/markdown";

// The list of published lexicons as Markdown.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(publishedMarkdown(allLexicons()));
}
