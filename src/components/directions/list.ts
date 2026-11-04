// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.

export const DIRECTIONS = [
  {
    slug: "orbit",
    name: "Orbit",
    idea: "The page is a living network. People gather into groups, walls form and fall away, and apps orbit the group.",
  },
  {
    slug: "atlas",
    name: "Atlas",
    idea: "The open social web as open land: a topographic map with groups as settlements and walled gardens as fenced plots.",
  },
  {
    slug: "breakout",
    name: "Breakout",
    idea: "A kinetic type poster. Giant letters crammed into a box, and scrolling breaks them out.",
  },
  {
    slug: "commons",
    name: "Commons",
    idea: "A community bulletin board of flyers, stickers and cards you can pick up and move, with each group looking like itself.",
  },
  {
    slug: "live",
    name: "Live group",
    idea: "One group, many apps, all working on one screen. Invite someone in one app and they show up in every other.",
  },
] as const;
