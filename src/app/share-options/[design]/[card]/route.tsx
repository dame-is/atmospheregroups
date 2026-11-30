import { DESIGNS, picture } from "@/components/share/picture";
import { cardFor } from "@/lib/share/cards";
import { SAMPLES } from "../../samples";

// One page's share picture in one of the designs, for the page that shows
// them all side by side (../../page.tsx). Not part of the launch.

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ design: string; card: string }> };

export function generateStaticParams() {
  return DESIGNS.flatMap((d) => SAMPLES.map((s) => ({ design: d.id, card: `${s.id}.png` })));
}

export async function GET(_: Request, { params }: Props) {
  const { design, card } = await params;
  const sample = SAMPLES.find((s) => `${s.id}.png` === card);
  const found = sample && cardFor(sample.path);
  if (!found) return new Response("No such picture", { status: 404 });
  return picture(found, design);
}
