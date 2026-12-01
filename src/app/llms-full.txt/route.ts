import { llmsText } from "@/lib/llms";

// llms.txt plus every lexicon schema, published and in the spec, as one Markdown file for agents.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await llmsText({ full: true }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
