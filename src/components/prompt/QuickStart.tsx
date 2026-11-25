import { MenuQuickStart } from "./MenuQuickStart";
import s from "./quick-start.module.css";

// The agent quick start on a page, where reading the spec comes first and
// building with an agent is the second way in: under Get started on the
// landing page (Ways in Parts.tsx) and on the spec's page. It looks and reads
// like the quick start in the phone menu (MenuQuickStart.tsx, styled as .ai in
// the heads' stylesheets), a block in signal mustard that turns to ink once it
// has copied, so the two read as one thing. Dame asked for that on 2026-11-25;
// before, it was a small outlined button.
export function QuickStart({ prompt, className }: { prompt: string; className?: string }) {
  return (
    <MenuQuickStart prompt={prompt} className={className ? `${s.quick} ${className}` : s.quick} />
  );
}
