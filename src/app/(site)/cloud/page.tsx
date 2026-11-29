import type { Metadata } from "next";
import { CloudMaker } from "@/components/cloud/maker/CloudMaker";
import s from "@/components/cloud/maker/maker.module.css";
import { Breath } from "@/components/motion/Breath";
import { CLOUD_MAKER } from "@/content/cloud-maker";

// The cloud maker: one of the site's clouds to change the shape and colors
// of. It's there for whoever finds it: nothing on the site links to it, it's
// marked noindex and left out of the sitemap, and until it's been looked over
// the launch build leaves it out (scripts/postbuild.mjs, docs/hosting.md).
export const metadata: Metadata = {
  title: CLOUD_MAKER.title,
  description: CLOUD_MAKER.description,
  robots: { index: false, follow: false },
};

export default function CloudPage() {
  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <Breath>{CLOUD_MAKER.title}</Breath>
        </h1>
        <p className={s.lede}>{CLOUD_MAKER.lede}</p>
      </header>
      <CloudMaker />
    </div>
  );
}
