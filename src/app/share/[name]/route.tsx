import { picture } from "@/components/share/picture";
import { cards, fileOf } from "@/lib/share/cards";

// Every page's share picture but the landing page's, which is at /share.png:
// one PNG a page, named after the page's path (fileOf in
// src/lib/share/cards.ts), drawn at build time. Any other name 404s.

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ name: string }> };

// The landing page's card comes first, and has its own route.
const others = () => cards().slice(1);

export function generateStaticParams() {
  const names = others().map(fileOf);
  // Two pages whose paths come to the same file name would share a picture.
  const twice = names.find((name, i) => names.indexOf(name) !== i);
  if (twice) throw new Error(`Two pages would both have the share picture /share/${twice}`);
  return names.map((name) => ({ name }));
}

export async function GET(_: Request, { params }: Props) {
  const { name } = await params;
  const card = others().find((c) => fileOf(c) === name);
  if (!card) return new Response("No such picture", { status: 404 });
  return picture(card);
}
