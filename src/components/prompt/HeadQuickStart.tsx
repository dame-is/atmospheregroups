import { Icon } from "@/components/Icon";
import { CopyPrompt } from "./CopyPrompt";
import { COPY, NAME } from "./words";

// The agent quick start in the running head on a wide screen, in both heads
// (the site's Head.tsx, and Breakout's Frame.tsx, which Liftoff uses): a
// small button that copies the prompt asking someone's AI to help them get
// going. Where the links fold into the phone menu, it goes too, and the menu
// has its own (MenuQuickStart.tsx). Once it has copied it says so in about as
// many letters, so the links beside it don't shift.
export function HeadQuickStart({ prompt, className }: { prompt: string; className: string }) {
  return (
    <CopyPrompt
      text={prompt}
      className={className}
      label={COPY}
      copied={
        <>
          <Icon name="check" size={16} />
          Copied. Paste it
        </>
      }
    >
      <Icon name="copy" size={16} />
      {NAME}
    </CopyPrompt>
  );
}
