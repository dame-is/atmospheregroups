import { badgeHtml, badges } from "@/lib/badge";
import { Pre } from "./Pre";
import s from "./prose.module.css";

// The works-with badges on /docs/build/badge/, each with a link to its SVG. MDX: <Badges />.
export function Badges() {
  return (
    <ul className={s.badges}>
      {badges().map((b) => (
        <li key={b.path} data-dark={b.path.includes("dark") || undefined}>
          <span className={s.badgeGround}>
            {/* biome-ignore lint/performance/noImgElement: a static export, without the image optimizer */}
            <img src={b.path} width={b.width} height={b.height} alt={b.label} />
          </span>
          <span className={s.badgeUse}>
            {b.use}, {b.width} by {b.height}.{" "}
            <a href={b.path} download>
              The SVG
            </a>
          </span>
        </li>
      ))}
    </ul>
  );
}

// The first badge's HTML for an app's site, in a copyable block. MDX: <BadgeHtml />.
export function BadgeHtml() {
  return (
    <Pre>
      <code>{badgeHtml(badges()[0])}</code>
    </Pre>
  );
}
