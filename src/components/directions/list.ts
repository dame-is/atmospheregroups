// The design directions being explored for the landing page. Each one lives
// at /directions/<slug>/ and is a sketch of a layout idea, not finished copy.
// `num` is the label in the switcher.

export const DIRECTIONS = [
  {
    slug: "orbit",
    num: "1",
    name: "Orbit",
    idea: "The page is a living network. Groups start out boxed inside other companies' apps, the walls fall away, and apps orbit the group. It plays on its own like a set of stories: a bar fills as each chapter plays, tap to skip ahead or go back, hold to pause.",
  },
  {
    slug: "thread",
    num: "2",
    name: "Thread",
    idea: "The page is a group chat that plays on its own: a group stuck inside FriendCorp gets its own account and carries on, same people, in every app. Scroll back through it like any chat.",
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
    name: "Flight",
    idea: "A working group you can use. It starts locked inside FriendCorp. Set it free and its picture, an owl, flies from app to app. One app fills the screen at a time, and the group is the same in each.",
  },
] as const;

// Earlier versions, kept for comparison. They're off the switcher; the list
// of directions mentions them under the rest.
export const EARLIER = [
  {
    slug: "orbit-scroll",
    name: "Orbit, scrolling",
    idea: "The first Orbit, where scrolling moves the story along.",
  },
] as const;
