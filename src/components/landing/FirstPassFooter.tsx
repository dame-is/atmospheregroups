import Link from "next/link";
import { FIRST_PASS_AUDIENCES as AUDIENCE_LINKS, EXTERNAL } from "@/lib/nav";
import s from "./FirstPassFooter.module.css";
import { Logo } from "./Logo";

export function FirstPassFooter() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <div className={s.brand}>
          <Logo />
          <p>A proposed open standard for groups on atproto.</p>
        </div>
        <nav className={s.cols} aria-label="Footer">
          <div>
            <h2>Who it's for</h2>
            {AUDIENCE_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
          <div>
            <h2>The standard</h2>
            <Link href="/docs/">Docs</Link>
            <Link href="/reference/lexicons/">Lexicons</Link>
            <a href={EXTERNAL.proposal}>The proposal on tangled</a>
          </div>
          <div>
            <h2>Around it</h2>
            <Link href="/projects/">Projects</Link>
            <a href={EXTERNAL.forumThread}>Community forum</a>
            <a href={EXTERNAL.atproto}>atproto.com</a>
          </div>
        </nav>
      </div>
      <p className={`wrap ${s.note}`}>Preview. The design and copy are drafts.</p>
    </footer>
  );
}
