import { Icon } from "@/components/Icon";
import { CopyPrompt } from "./CopyPrompt";
import s from "./quick-start.module.css";
import { COPY, NAME } from "./words";

// A small button that copies the agent quick start (src/content/prompts.ts),
// for a place where reading the spec comes first and building with an agent
// is the second way in: under Get started on the landing page (Ways in
// Parts.tsx) and at the top of the spec. Outlined, at the size of a line of
// type, so it doesn't make the page read as an AI product. It keeps its size
// when it says Copied (CopyPrompt's keepSize), so nothing around it moves.
export function QuickStart({ prompt, className }: { prompt: string; className?: string }) {
  return (
    <CopyPrompt
      text={prompt}
      className={className ? `${s.quick} ${className}` : s.quick}
      label={COPY}
      keepSize
      copied={
        <>
          <Icon name="check" size={15} />
          Copied
        </>
      }
      failed={
        <>
          <Icon name="copy" size={15} />
          Couldn't copy it
        </>
      }
    >
      <Icon name="copy" size={15} />
      {NAME}
    </CopyPrompt>
  );
}
