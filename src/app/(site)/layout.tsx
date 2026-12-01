import type { ReactNode } from "react";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";

// The layout for every page except the landing page at /, which has its own.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteFrame>
      <Head />
      <main id="content">{children}</main>
      <Foot />
    </SiteFrame>
  );
}
