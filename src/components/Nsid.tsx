import { Fragment, type ReactNode } from "react";

// NSIDs may wrap after any dot, so long names break at a sensible place on
// narrow screens instead of mid-word.
export function breakable(id: string): ReactNode {
  const parts = id.split(".");
  return parts.map((part, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: segments can repeat, order is fixed
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <>
          .<wbr />
        </>
      )}
    </Fragment>
  ));
}

export function Nsid({ id }: { id: string }) {
  return <code>{breakable(id)}</code>;
}
