// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.
// `num` is the label in the switcher and the list; a second version of a
// direction shares its number. `short` is what the switcher calls it on a
// phone, where a long name pushes the others off the end. The first Orbit,
// which you scroll, is kept at /directions/orbit-scroll/ and on neither.

interface Direction {
  slug: string;
  num: string;
  name: string;
  short?: string;
}

export const DIRECTIONS: readonly Direction[] = [
  {
    slug: "orbit",
    num: "1",
    name: "Orbit",
  },
  {
    slug: "thread",
    num: "2",
    name: "Thread",
  },
  {
    slug: "breakout",
    num: "3",
    name: "Breakout",
  },
  {
    slug: "breakout-plays",
    num: "3b",
    name: "Breakout, on its own",
    short: "On its own",
  },
  {
    slug: "commons",
    num: "4",
    name: "Commons",
  },
  {
    slug: "live",
    num: "5",
    name: "Flight",
  },
  {
    slug: "daylight",
    num: "6",
    name: "Daylight",
  },
];
