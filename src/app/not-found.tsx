import Link from "next/link";
import { Breath } from "@/components/motion/Breath";
import { Foot } from "@/components/site/Foot";
import { Head } from "@/components/site/Head";
import { SiteFrame } from "@/components/site/SiteFrame";
import { PAGES } from "@/content/pages";
import { agentPrompt } from "@/content/prompts";
import { addresslessMeta } from "@/lib/meta";
import { SPEC_HREF } from "@/lib/nav";
import s from "./not-found.module.css";

// The one file stands in for every address with nothing at it, so it names
// no address of its own.
export const metadata = addresslessMeta(PAGES.missing);

export default function NotFound() {
  return (
    <SiteFrame>
      <Head prompt={agentPrompt("start").text} />
      <main id="content" className={s.page}>
        {/* FriendCorp's box with its lid up and nothing in it, and the group out
            over it. Drawn in not-found.module.css. */}
        <div className={s.figure} aria-hidden="true">
          <div className={s.crate}>
            <span className={s.lid}>FriendCorp</span>
            <svg className={s.group} viewBox="0 0 150 84" aria-hidden="true">
              <g opacity="0.42">
                <circle cx="46" cy="50" r="30" />
                <circle cx="84" cy="36" r="36" />
                <circle cx="118" cy="56" r="26" />
                <path d="M46 56h74v26H46z" />
              </g>
              <g opacity="0.7">
                <circle cx="38" cy="58" r="24" />
                <circle cx="66" cy="50" r="26" />
                <circle cx="90" cy="64" r="18" />
                <path d="M38 60h52v22H38z" />
              </g>
              <circle cx="84" cy="68" r="14" />
              <circle cx="104" cy="62" r="18" />
              <circle cx="124" cy="70" r="12" />
              <path d="M84 68h40v14H84z" />
            </svg>
          </div>
        </div>
        <h1 className={s.title}>
          <Breath>{`${PAGES.missing.title}.`}</Breath>
        </h1>
        <p className={s.text}>
          There's no page at this address. The docs are off the site for now, so an old link to them
          ends up here.
        </p>
        <p className={s.links}>
          <Link href="/" className="btn">
            Back to the start
          </Link>
          <Link href={SPEC_HREF} className="btn">
            The spec
          </Link>
        </p>
      </main>
      <Foot />
    </SiteFrame>
  );
}
