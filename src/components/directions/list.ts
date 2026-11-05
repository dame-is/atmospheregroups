// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.

export const DIRECTIONS = [
  {
    slug: "orbit",
    name: "Orbit",
    idea: "The page is a living network. People gather into groups, walls form and fall away, and apps orbit the group.",
  },
  {
    slug: "thread",
    name: "Thread",
    idea: "The page is a group chat. Scroll and the story arrives as messages: a group stuck inside FriendCorp gets its own account and carries on, same people, in every app.",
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
    idea: "You're inside a working group. One app fills the screen at a time, each its own world, while the group itself stays the same in all of them.",
  },
] as const;
