import { reliefPng } from "@/components/directions/atlas/relief";

// The Atlas map's relief shading, written out as a static PNG at build time.
export const dynamic = "force-static";

export function GET() {
  return new Response(reliefPng(), {
    headers: { "content-type": "image/png" },
  });
}
