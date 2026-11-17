import { Icon } from "@/components/Icon";
import { CopyPrompt } from "./CopyPrompt";
import { COPY, NAME } from "./words";

// The agent quick start in the phone menu of both running heads (the site's
// Head.tsx, and Breakout's Frame.tsx, which Liftoff uses): one tap copies the
// prompt that asks someone's AI to help them get going. Each head styles it in
// its own stylesheet, through `className` and the parts marked data-ai.
export function MenuQuickStart({ prompt, className }: { prompt: string; className: string }) {
  return (
    <CopyPrompt
      text={prompt}
      className={className}
      label={COPY}
      copied={
        <>
          <span data-ai="title">Copied</span>
          <span data-ai="note">Now paste it into your AI app</span>
          <Icon name="check" size={26} />
        </>
      }
    >
      <span data-ai="title">{NAME}</span>
      <span data-ai="note">A prompt to paste into any AI app</span>
      <Icon name="copy" size={26} />
    </CopyPrompt>
  );
}
