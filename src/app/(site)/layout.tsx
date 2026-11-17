import type { ReactNode } from "react";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";
import { agentPrompt } from "@/content/prompts";

// The site's own pages: the running head, the page, the foot, on Liftoff's
// paper and grid (src/app/site.css). The landing page at / and the design
// directions under /directions/ bring their own. The head's phone menu copies
// the agent quick start, made here because its links are built from the
// site's address at build time.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteFrame>
      <Head prompt={agentPrompt("start").text} />
      <main id="content">{children}</main>
      <Foot />
    </SiteFrame>
  );
}
