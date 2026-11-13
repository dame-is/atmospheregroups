// Breakout's wording, apart from the two captions under the box in its
// opening. Both versions of Breakout read it from here, and so does Liftoff,
// which sets the same statements, so a line changed here changes in all of
// them. A change of length still means fitting each again, in its own styles.
// All of it is a draft for Dame to rewrite.

// What's written on FriendCorp's box: the app's name and the group's on the
// lid, and the small print on the floor. Liftoff's box carries them too.
export const BOX = {
  app: "FriendCorp",
  group: "Overdue Book Club",
  small:
    "© FriendCorp Inc. All rights reserved. Members may not leave. Posts, photos and member lists belong to FriendCorp. Export is not available.",
};

// No more starting over. The statement itself is set letter by letter where
// it's used; this is what sits under it.
export const ONCE = {
  line: "No more starting over.",
  note: "When you make a group with Open Social, it's built to last. The group gets an account of its own that's controlled by its people, not by a platform.",
  // What the group's account holds.
  made: ["Account", "Members", "Roles", "Rules"],
};

// Surf the web, together: in the three pieces the playing versions set it in,
// the app names on the band that runs through it, and the note under it.
export const SURF = { lead: "Surf", rest: "the web,", last: "together." };
export const SURF_LINE = `${SURF.lead} ${SURF.rest} ${SURF.last}`;
export const SURF_NOTE =
  "The same group shows up in every app that supports the standard. Reading app, calendar, photos, chat, your own site.";
export const BAND = ["Reading app", "Calendar", "Photos", "Chat", "Your own site", "Event signups"];

// The numbers.
export const ROWS = [
  { n: "1", unit: "group", note: "Overdue Book Club" },
  { n: "3", unit: "roles", note: "Owner, moderator, member" },
  { n: "214", unit: "members", note: "Nobody joins twice" },
  { n: "Every", unit: "app", note: "That supports the standard" },
];
export const ROWS_LINE = "One group. Three roles. 214 members. Every app.";

// The two doors, app makers first. Both words are set at one size, the size
// at which each fills its field at its full stretch: EM is that width, in em.
// `wdth` and `wght` are where a word ends up. The short one goes all the way
// out; the long one is nearly the width of the field while it rests, so it
// only has a little way to go.
export const WAYS_TITLE = "Two ways to start.";
export const EM = 8.2;
export const DOORS = [
  {
    href: "/app-makers/",
    word: "App makers",
    wdth: 151,
    wght: 1000,
    tone: "sky",
    line: "Add groups to your app without building membership from scratch. Plus, people can arrive into your app with their groups already set up.",
  },
  {
    href: "/community-organizers/",
    word: "Community organizers",
    wdth: 56,
    wght: 760,
    tone: "field",
    line: "One list of members, roles and rules, whichever tools your volunteers use.",
  },
] as const;
