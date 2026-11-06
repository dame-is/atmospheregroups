// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.
// `num` is the label in the switcher; a variant of a direction shares its number.

export const DIRECTIONS = [
  {
    slug: "orbit",
    num: "1",
    name: "Orbit",
    idea: "The page is a living network. Groups start out boxed inside other companies' apps, the walls fall away, and apps orbit the group.",
  },
  {
    slug: "orbit-steps",
    num: "1b",
    name: "Orbit, story",
    idea: "Orbit's story plays on its own like a set of stories: a bar fills as each chapter plays, tap to skip ahead or go back, hold to pause. The rest of the page scrolls normally.",
  },
  {
    slug: "thread",
    num: "2",
    name: "Thread",
    idea: "The page is a group chat. Scroll and the story arrives as messages: a group stuck inside FriendCorp gets its own account and carries on, same people, in every app.",
  },
  {
    slug: "breakout",
    num: "3",
    name: "Breakout",
    idea: "A kinetic type poster. Giant letters crammed into a box, and scrolling breaks them out.",
  },
  {
    slug: "commons",
    num: "4",
    name: "Commons",
    idea: "A community bulletin board of flyers, stickers and cards you can pick up and move, with each group looking like itself.",
  },
  {
    slug: "live",
    num: "5",
    name: "Live group",
    idea: "You're inside a working group. One app fills the screen at a time, each its own world, while the group itself stays the same in all of them.",
  },
] as const;
