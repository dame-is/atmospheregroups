// What FriendCorp does to its box while the group is shut in it, in Liftoff's
// first part: the lines of small print that come up in the floor, and the
// notices stuck over the box. They take turns, a line and then a notice, and
// come faster each time. Then the wording of the fifth part, where the group
// moves to another host. The rest of Liftoff's wording is Breakout's and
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
// A small box, as on a phone, they would bury. There they go round its edges
// and leave the word showing: `edge` is where, across and down, measured the
// same way.
export const NOTICES: {
  text: string;
  x: number;
  y: number;
  turn: number;
  edge: [number, number];
}[] = [
  { text: "Now with ads.", x: -0.3, y: -0.2, turn: -5, edge: [-0.36, -0.46] },
  { text: "Pay to reach your own members.", x: 0.42, y: 0.12, turn: 3, edge: [0.38, -0.16] },
  { text: "Export removed.", x: -0.5, y: 0.5, turn: 4, edge: [-0.5, 0.82] },
  { text: "Terms changed.", x: 0.52, y: 0.78, turn: -4, edge: [0.5, 0.58] },
  { text: "Messages are Pro only.", x: -0.1, y: 1.12, turn: -2, edge: [0.08, 1.26] },
];

// The fifth part: moving day. The group lifts off one host's plot and lands
// on another's. The statement is set a line at a time, without its full
// stops, which are drawn in the signal mustard. The hosts are made up, and so
// is their .example domain, so no real host reads as the one being left. What
// stays behind is what the proposal says doesn't move (docs/what-travels):
// join requests and the moderation queue. Not every host can move a group
// yet, and the note says so.
export const MOVE = {
  lines: ["Change hosts", "Keep everyone"],
  note: "A host is the service that keeps a group online. A group can move to another one and take its members, roles and rules. Not every host supports moving yet.",
  hosts: [
    {
      name: "Host A",
      at: "host-a.example",
      note: "Join requests and the moderation queue stay here.",
    },
    { name: "Host B", at: "host-b.example", note: "Its members, roles and rules arrive with it." },
  ],
  // Left on the first host's plot once the group has gone.
  left: ["Join requests", "Moderation queue"],
};
export const MOVE_LINE = MOVE.lines.map((line) => `${line}.`).join(" ");

// Under the doors, before the projects: the same group in one app after
// another, while its cloud stays put over them (Every.tsx). The apps are made
// up, each on its own .example domain, and so is everything in them. `says`
// is what each one shows, read out for anyone who can't see it.
export const EVERY = {
  title: "Same group, every app.",
  lede: "The group is its own account on the network, so any app that supports the standard can show it. Each app draws it its own way. The members, their roles and the rules come along, and nobody has to join again.",
  apps: [
    {
      key: "books",
      label: "Reading app",
      at: "books.example",
      says: "In a reading app: the club's book for Thursday, and 131 of its 214 members have finished it.",
    },
    {
      key: "calendar",
      label: "Calendar",
      at: "calendar.example",
      says: "In a calendar: book night on Thursday at 7 pm, hosted by the club, with 23 going.",
    },
    {
      key: "chat",
      label: "Chat",
      at: "chat.example",
      says: "In a chat app: the club's 214 members talking about Thursday.",
    },
    {
      key: "photos",
      label: "Photos",
      at: "photos.example",
      says: "In a photos app: the club's summer picnic, 38 photos.",
    },
  ],
} as const;
