import { type CSSProperties, Fragment } from "react";

// A title whose words widen from narrow and light to full width and weight, one after another
// (.breath in site.css; --w staggers the delay).
//
// Each word keeps a hidden, zero-height copy at full width in ::before (from data-word), so lines
// break where they end up and nothing below shifts. CSS draws the copy, so screen readers,
// selection and search only meet the word once.
export function Breath({ children }: { children: string }) {
  const words = children.split(" ");
  return words.map((word, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: a word can repeat, and the order is fixed
    <Fragment key={i}>
      <span className="breath" data-word={word} style={{ "--w": i } as CSSProperties}>
        <span className="breath-live">{word}</span>
      </span>
      {i < words.length - 1 ? " " : null}
    </Fragment>
  ));
}
