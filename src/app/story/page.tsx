import type { Metadata } from "next";
import { cloudArt, cloudRound } from "@/components/cloud/Cloud";
import type { CloudShape, StoryClouds } from "@/components/story/player";
import { Story } from "@/components/story/Story";
import { STORY_PAGE } from "@/content/story";
import { SHARED } from "@/lib/meta";
import { proposalSource } from "@/lib/proposal";
import { pictureOf } from "@/lib/share/cards";

// Shared by link for now, so it stays out of search and the sitemap. It sits outside the (site)
// layout, with no running head or foot, and has no Markdown copy, since it's a drawing.
export const metadata: Metadata = {
  title: STORY_PAGE.title,
  description: STORY_PAGE.description,
  alternates: { canonical: "./" },
  openGraph: { ...SHARED, url: "./", images: [pictureOf("/")] },
  robots: { index: false, follow: false },
};

// The clouds are the site's own (Cloud.tsx), worked out here so the page ships only their paths.
// The club is mustard on the sky; the far ones take the page's colors in story.module.css.
function shape(members: number, seed: number, tint?: string): CloudShape {
  const a = cloudArt({ members, seed, behind: "#2a5cf0", tint });
  return {
    w: a.box.w,
    back: a.back.d,
    front: [a.front[0].d, a.front[1].d],
    account: a.account,
    ring: a.ring.r,
    dot: a.dot.r,
    fills: tint ? [a.back.fill, a.front[0].fill, a.front[1].fill] : undefined,
    rules: cloudRound(members, seed, 0.09),
  };
}

const CLOUDS: StoryClouds = {
  club: shape(40, 40, "#eeb111"),
  far: [shape(22, 7), shape(8, 2), shape(22, 11)],
};

export default function StoryPage() {
  const { repo } = proposalSource();
  // .site gives the page the site's tokens and paper without its frame.
  return (
    <div className="site">
      <main id="content">
        <Story clouds={CLOUDS} specUrl={`${repo}/commit/${STORY_PAGE.checked.commit}`} />
      </main>
    </div>
  );
}
