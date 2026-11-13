import type { ReactNode } from "react";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";

// The site's own pages: the running head, the page, the foot, on Liftoff's
// paper and grid (src/app/site.css). The landing page at / and the design
// directions under /directions/ bring their own.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteFrame>
      <Head />
      <main id="content">{children}</main>
      <Foot />
    </SiteFrame>
  );
}
