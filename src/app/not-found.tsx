import Link from "next/link";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";
import s from "./not-found.module.css";

export default function NotFound() {
  return (
    <SiteFrame>
      <Head />
      <main id="content" className={s.page}>
        <h1 className={s.title}>Nothing here.</h1>
        <p className={s.text}>
          There's no page at this address. It may have moved when the docs came over from
          docs.opensocial.fyi.
        </p>
        <p className={s.links}>
          <Link href="/" className="btn">
            Back to the start
          </Link>
          <Link href="/docs/" className="btn">
            The docs
          </Link>
        </p>
      </main>
      <Foot />
    </SiteFrame>
  );
}
