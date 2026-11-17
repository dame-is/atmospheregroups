import { type CSSProperties, Fragment } from "react";

// A title that lets its breath out: it arrives narrow, the way the word is
// shut in Liftoff's box, and opens to its own width, a word at a time. Only
// the typeface moves, along its width and weight (.breath in site.css).
//
// The lines must break where they will end up, so nothing under the title
// shifts. So each word keeps a copy of itself at full width, in a pseudo
// element that takes no height and can't be seen (the word again, in
// data-word). That holds the word's place while the word itself widens. The
// copy is drawn by CSS, so screen readers, selection and the search index only
// ever meet the word once.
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
