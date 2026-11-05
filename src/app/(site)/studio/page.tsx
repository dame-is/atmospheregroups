import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { Studio } from "@/components/studio/Studio";
import s from "./studio-page.module.css";

// A first pass at a mark maker for groups. Kept out of the nav and the
// sitemap, and out of search, until Dame decides where it belongs.
export const metadata: Metadata = {
  title: "Mark studio",
  description: "Make a square picture for your group, to use as its avatar in every app.",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  return (
    <PageShell label="Studio">
      <div className={s.intro}>
        <h1 className={`display ${s.title}`}>Make a mark for your group</h1>
        <p>
          Every app shows a group by its picture, so give yours one people will recognize. Start
          from an idea, press Surprise me, then change whatever you like. It all happens in your
          browser and nothing is uploaded.
        </p>
        <p className={s.draft}>Draft. The example groups are made up.</p>
      </div>
      <Studio />
    </PageShell>
  );
}
