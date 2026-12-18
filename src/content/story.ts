// The words for the story at /story/: two short scenes on one person's account, then ten that
// follow one made-up book club (src/components/story/). Each scene's captions change at the given second, in step with the
// drawing, so a change of timing here goes with one in its scenes.ts. Every name here is made up.

export const STORY_PAGE = {
  href: "/story/",
  title: "How a group works",
  description:
    "Twelve short scenes, from one person's account to a made-up book club: its own account, its members' data, the same group in every app, and what everyone keeps.",
  lede: "Twelve short scenes, from one person's account to a made-up book club. Step through them at your own pace.",
  note: "A made-up person, book club and apps. The standard and atproto spaces are both in beta.",
  // The spec's commit the scenes were checked against, which stays put when the site's copy of
  // the spec moves on.
  checked: { commit: "6bb0f3a81381722e627432a0d3473cc12e31f0a1", date: "1 December 2026" },
} as const;

export interface StoryScene {
  id: string;
  title: string;
  /** What the scene shows, for anyone who can't see it. */
  alt: string;
  /** How long it plays, in seconds. */
  dur: number;
  /** The caption under the title, from the given second on. */
  subs: readonly (readonly [number, string])[];
  /** A note at the bottom, from the given second on, where the scene can be tapped. */
  hint?: { t: number; text: string };
  /** The last scene, which shows the ways onward. */
  end?: boolean;
}

export const STORY_SCENES: readonly StoryScene[] = [
  {
    id: "you",
    title: "You have an account, and a host keeps it",
    alt: "Nia appears in an open sky with her handle under it, joined by a thread to her PDS on the ground, which keeps her posts, likes and follows.",
    dur: 9,
    subs: [
      [0, "Nia has her own ID and handle, @nia.example."],
      [3.6, "Her account lives on a host, her PDS. It keeps her posts, likes and follows."],
    ],
  },
  {
    id: "everywhere",
    title: "Same you, every app",
    alt: "Nia is signed in to three apps, Dogear, Natter and Showbill, with the same account. What she does in each is saved to her PDS below. Then her PDS moves to a new host, and the apps join it there.",
    dur: 12,
    subs: [
      [0, "Nia signs in to a book app, a chat app and an events app with the same account."],
      [4.4, "Each app saves what she does to her PDS, so she doesn't start over in each one."],
      [8.2, "If she moves to another host, her handle and data move with her."],
    ],
  },
  {
    id: "account",
    title: "A group is an account too",
    alt: "The Overdue Book Club rises as a cloud into an open sky, with its handle under it, joined by a thread to a group host on the ground.",
    dur: 8.5,
    subs: [
      [0, "The Overdue Book Club has its own ID and handle, just like Nia."],
      [4.2, "It lives on a group host. Nobody signs in as the group."],
    ],
  },
  {
    id: "files",
    title: "Your data is like a folder of files",
    alt: "Nia's PDS pictured as a file browser, with folders for her profile, posts and likes, then a folder for the book club marked as a space.",
    dur: 9.5,
    subs: [
      [
        0,
        "What you post is saved as records on your own server, your PDS. It's like a folder of files.",
      ],
      [
        4.4,
        "Any compatible app can read those records. A group's records get a folder of their own, its space.",
      ],
    ],
  },
  {
    id: "post",
    title: "Posting adds a new record",
    alt: "Nia writes a post in an app called Dogear. It flies down into the book club folder of Nia's PDS as a new record, and the folder is marked members only.",
    dur: 10,
    subs: [
      [0, "Nia posts the club's next book from an app called Dogear."],
      [3.4, "The post is saved as a record in the club's folder, on Nia's own PDS."],
      [6.6, "Only people the club lets in can open that folder. The group host keeps that list."],
    ],
  },
  {
    id: "gather",
    title: "The app gathers it from everyone",
    alt: "Sam opens the club in Dogear. The group host hands Sam's app a pass, the pass goes to Nia's, Rosa's and Sam's PDS, and their records fly up into one feed.",
    dur: 11.5,
    subs: [
      [0, "Sam opens the club. The group host checks Sam is a member and hands over a pass."],
      [3.8, "Sam's app shows that pass to each member's PDS and collects the club's records."],
      [7.6, "Put together, they make one feed. None of it was copied to the group."],
    ],
  },
  {
    id: "apps",
    title: "Same group, every app",
    alt: "Three app windows cut into the page, Dogear, Natter and Showbill, all looking out on one sky. The club's cloud drifts from one window to the next, and each app shows the club's name, members and roles.",
    dur: 11.5,
    subs: [
      [0, "Like your own account, the club works in any app that supports the standard."],
      [3.6, "Its name, members and roles are already there. Nothing to set up again."],
      [7.6, "Each app keeps its own kind of posts in a space of its own."],
    ],
  },
  {
    id: "move",
    title: "A group can move hosts, just like you",
    alt: "The club's cloud is joined to one group host. A bundle of the group's own records moves to a new host and the thread joins there, while the members' PDSes below stay as they were.",
    dur: 10,
    subs: [
      [0, "Its account points to its host, the way yours points to your PDS."],
      [2.6, "Moving takes the group's own records, its members, roles and rules, to a new host."],
      [
        6.0,
        "Same handle, same members. The posts never moved. They were in members' PDSes all along.",
      ],
    ],
  },
  {
    id: "roles",
    title: "Roles decide what you can do",
    alt: "Nia's roles in the club add up from member to moderator to admin, ticking more things she can do. Then a post goes to Nia's PDS, saved as Nia, and a pin goes to the group host, saved as the group.",
    dur: 12,
    subs: [
      [
        0,
        "Roles add up, a bit like sharing settings on a shared folder. Each space says which roles can read it.",
      ],
      [
        6.4,
        "A post is saved as Nia, on Nia's PDS. A pin is saved as the group, on its host, if Nia's roles allow it.",
      ],
    ],
  },
  {
    id: "looks",
    title: "Each group can look like itself",
    alt: "Six groups, from a book club to a tenants' association, each the same grey card in FriendCorp's app. A line sweeps across, and on the open sky each becomes its own thing: a mustard library book, a concert poster, a playing card, a race bib, a matchbox and a yard sign.",
    dur: 12,
    subs: [
      [0, "In FriendCorp's app, every group looks the same."],
      [4.4, "Out here, each one shows up its own way, in the apps and sites it uses."],
      [
        8.4,
        "Each group owns its data, so it can have a site of its own, or an app made for the way it meets.",
      ],
    ],
  },
  {
    id: "owned",
    title: "Owned by people, not by apps",
    alt: "The book club meets in a chat app, and Nia posts there. The app shuts down. Nia's post is still on her PDS, and the club's members and roles are still on its group host. A new app opens in the same place and picks up the whole club.",
    dur: 13,
    subs: [
      [0, "The club meets in a chat app, and Nia posts there."],
      [4.4, "Then the app shuts down."],
      [6.2, "Nia's post is still on her PDS. The club's members and roles are still on its host."],
      [9.4, "So a new app can pick up the whole club right away."],
    ],
  },
  {
    id: "build",
    title: "Start building",
    alt: "The club's cloud in the open sky, with ways to start building below.",
    dur: 4,
    subs: [[0, "Your app brings its own space. The group brings everything else."]],
    end: true,
  },
];

// The other ending, to compare with "owned": /story/?end=walled plays it in its place.
export const STORY_WALLED: StoryScene = {
  id: "walled",
  title: "Owned by people, not by apps",
  alt: "The book club shut in FriendCorp's app, its members, roles and Nia's post behind the app's walls. The walls come down: Nia's post goes to her PDS, and the club's members and roles to its own group host. Then three apps open onto the same club, reading from both.",
  dur: 13,
  subs: [
    [0, "In a walled garden, the app holds the club: its members, its roles, its posts."],
    [4.4, "Out here, Nia keeps her posts, and the club keeps its members and roles."],
    [9, "So any app can open the same club, and none of them owns it."],
  ],
};

/** The scenes in order, with the ending that `end` names. */
export const storyScenes = (end: string | null): readonly StoryScene[] =>
  end === "walled" ? STORY_SCENES.map((s) => (s.id === "owned" ? STORY_WALLED : s)) : STORY_SCENES;

// What FriendCorp's app says in "looks", and the six groups it shows there, as on the homepage
// (src/components/landing/copy.ts and groups.ts).
export const STORY_LOOKS = {
  app: "FriendCorp",
  print: "Photos may be used to train our models.",
  walls: "Leaving deletes everything.",
  groups: [
    { key: "book", name: "Overdue Book Club", members: 214, place: "In a reading app" },
    { key: "choir", name: "Tuesday Night Choir", members: 45, place: "In a calendar" },
    { key: "game", name: "Sam's Game Night", members: 23, place: "In a group chat" },
    { key: "run", name: "Austin Run Club", members: 38, place: "In a running app" },
    { key: "coffee", name: "Matchbox Coffee Shop", members: 52, place: "On its own site" },
    { key: "tenants", name: "Maple Ave Tenants", members: 140, place: "In a neighborhood app" },
  ],
} as const;

// The last scene's ways onward.
export const STORY_ONWARD = {
  site: { title: "Atmosphere Groups", line: "The main site" },
  build: { title: "Start building", line: "Where to begin, for you or your AI agent" },
  spec: { title: "The spec", line: "All of it, on one page" },
  again: { title: "Watch again", line: "From the start" },
} as const;
