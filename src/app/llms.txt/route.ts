import { llmsText } from "@/lib/llms";

// The proposal and the docs as one Markdown file, for agents (src/lib/llms.ts). Built once,
// with the rest of the static site.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await llmsText({ full: false }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
