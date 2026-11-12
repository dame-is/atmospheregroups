// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.
// `num` is the label in the switcher and the list: a number, or for Liftoff
// the two it's made from. The top picks come first;
// the rest follow, set back a step in both. A direction with more than one
// version lists them in `versions`, the first of which is at its own `slug`.
// The first Orbit, which you scroll, is kept at /directions/orbit-scroll/ and
// on neither. Liftoff, the newest, is Breakout and Orbit as one page, so it
// sits with the picks, after the two it's made from.

interface Version {
  slug: string;
  name: string;
}

interface Direction {
  slug: string;
  num: string;
  name: string;
  pick: boolean;
  versions?: readonly Version[];
}

export const DIRECTIONS: readonly Direction[] = [
  {
    slug: "breakout",
    num: "1",
    name: "Breakout",
    pick: true,
    versions: [
      { slug: "breakout", name: "Scroll" },
      { slug: "breakout-plays", name: "Autoplay" },
    ],
  },
  {
    slug: "orbit",
    num: "2",
    name: "Orbit",
    pick: true,
  },
  {
    slug: "liftoff",
    num: "1+2",
    name: "Liftoff",
    pick: true,
  },
  {
    slug: "live",
    num: "3",
    name: "Flight",
    pick: true,
  },
  {
    slug: "thread",
    num: "4",
    name: "Thread",
    pick: false,
  },
  {
    slug: "commons",
    num: "5",
    name: "Commons",
    pick: false,
  },
  {
    slug: "daylight",
    num: "6",
    name: "Daylight",
    pick: false,
  },
];

// The address of a direction's page, or of one of its versions.
export const href = (slug: string) => `/directions/${slug}/`;

// Whether `pathname` is a direction's page, or any of its versions.
export function isAt(d: Direction, pathname: string): boolean {
  const slugs = d.versions ? d.versions.map((v) => v.slug) : [d.slug];
  return slugs.some((slug) => pathname.startsWith(href(slug)));
}
