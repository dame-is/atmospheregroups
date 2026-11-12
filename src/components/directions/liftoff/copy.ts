// What FriendCorp does to its box while the group is shut in it, in Liftoff's
// first part: the lines of small print that come up in the floor, and the
// notices stuck over the box. They take turns, a line and then a notice, and
// come faster each time. The rest of Liftoff's wording is Breakout's and
// Orbit's. All of it is a draft for Dame to rewrite.

// The small print, in the order it comes up. Each new line goes in over the
// last, so the first ends up at the bottom.
export const SMALL_PRINT = [
  "Posts reach 1 member in 10. Pay for more.",
  "Photos may be used to train our models.",
  "Groups over 50 members need a Pro plan.",
  "Member lists can't be exported.",
  "Leaving deletes everything.",
];

// The notices, in the order they're stuck on. `x` and `y` are where each
// goes: across from the middle of the box in box widths, and down from the
// top of the word in box heights. `turn` is how far it's tilted, in degrees.
export const NOTICES = [
  { text: "Now with ads.", x: -0.3, y: -0.2, turn: -5 },
  { text: "Pay to reach your own members.", x: 0.42, y: 0.12, turn: 3 },
  { text: "Export removed.", x: -0.5, y: 0.5, turn: 4 },
  { text: "Terms changed.", x: 0.52, y: 0.78, turn: -4 },
  { text: "Messages are Pro only.", x: -0.1, y: 1.12, turn: -2 },
];
