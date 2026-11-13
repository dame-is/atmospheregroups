import { llmsText } from "@/lib/llms";

// The docs as one Markdown file, for agents (src/lib/llms.ts). Built once,
// with the rest of the static site.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText({ full: false }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
