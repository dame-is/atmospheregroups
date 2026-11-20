import { Icon } from "@/components/Icon";
import { agentPrompt, type PromptName } from "@/content/prompts";
import s from "./agent-prompt.module.css";
import { CopyPrompt } from "./CopyPrompt";
import { PromptText } from "./PromptText";

// One of the agent quick start's prompts, for the quick start page
// (/docs/quick-start/), where MDX writes it as <AgentPrompt name="makers" />:
// what it has the agent do, a button that copies it, and the text itself, so
// people can read what they paste. The text starts folded to its first few
// lines, with a button that shows the rest (PromptText.tsx). llms.txt writes
// the same text out as a code block (src/lib/llms.ts).
export function AgentPrompt({ name }: { name: PromptName }) {
  const p = agentPrompt(name);
  return (
    <div className={s.prompt}>
      <div className={s.top}>
        <span className={s.blurb}>{p.blurb}</span>
        <CopyPrompt
          text={p.text}
          className={s.copy}
          keepSize
          copied={
            <>
              <Icon name="check" size={18} />
              Copied
            </>
          }
        >
          <Icon name="copy" size={18} />
          Copy prompt
        </CopyPrompt>
      </div>
      <PromptText text={p.text.trim()} />
    </div>
  );
}
