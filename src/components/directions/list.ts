// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.
// `num` is the label in the switcher and the list. The first Orbit, which you
// scroll, is kept at /directions/orbit-scroll/ and on neither.

export const DIRECTIONS = [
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
] as const;
