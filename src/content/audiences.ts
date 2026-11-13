// The audiences: the doors on the landing page and the pages behind them.
// Draft copy, for Dame to rewrite. The groups in each story are made up.
//
// The landing page offers two ways in, app makers first and then community
// organizers (WAYS_IN, at the bottom). Friends and family keeps its page, and
// the first pass at a landing page still has a door to it.
//
// No line here should promise more than travels between apps. Who's in a
// group and their roles come along on their own; posts, photos and events
// only when the next app reads the same kind of space (TRAVELS, and
// /docs/what-travels/).

import type { IconName } from "@/components/Icon";
import { BOOK_CLUB, COFFEE_SHOP, type ExampleGroup, RUN_CLUB } from "./groups";

export interface Audience {
  slug: string;
  label: string;
  tone: "sunrise" | "field" | "sky";
  door: { title: string; text: string };
  /**
   * The door's name, set across the top of the page as wide as it goes, as
   * the doors on the landing page are. `em` is its width at that setting, in
   * em, so it can be sized to fill the page. Measured in Roboto Flex in a
   * browser at optical size 144, which the giant words are pinned to, with a
   * hair to spare; a change to the word or the setting means measuring again.
   */
  word: { text: string; wdth: number; wght: number; em: number };
  /** The example group's cloud: how big it is, and which shape. */
  cloud: { members: number; seed: number };
  hero: { title: string; lede: string };
  group: ExampleGroup;
  story: {
    title: string;
    intro: string;
    beats: { icon: IconName; title: string; text: string }[];
  };
  gets: { title: string; items: { icon: IconName; title: string; text: string }[] };
  start: {
    steps: { title: string; text: string; href?: string; link?: string }[];
    note: string;
  };
}

export const AUDIENCES: Audience[] = [
  {
    slug: "friends-and-family",
    label: "Friends & family",
    tone: "sunrise",
    door: {
      title: "Friends & family",
      text: "The book club, the family chat, the group that plans the yearly trip. Keep your people together when an app changes.",
    },
    word: { text: "Friends and family", wdth: 62, wght: 820, em: 7.32 },
    cloud: { members: 58, seed: 40 },
    hero: {
      title: "Keep your people together, whichever app you're in.",
      lede: "Most group chats live inside one company's app. When that app adds ads or changes hands, the group starts over somewhere else. A group on Open Social has an account of its own, so who's in it carries on when you switch apps.",
    },
    group: BOOK_CLUB,
    story: {
      title: "Overdue Book Club, nine years in",
      intro: "A made-up book club, to show how it works.",
      beats: [
        {
          icon: "book",
          title: "Maya starts the group in a reading app",
          text: "She gives it a name and invites people by the handles they already use.",
        },
        {
          icon: "people",
          title: "Everyone joins as themselves",
          text: "Nia signs in with her Bluesky account. Priya uses the one she made for a photo app last year. Nobody needs a new profile.",
        },
        {
          icon: "calendar",
          title: "They add a calendar app",
          text: "It already knows the group. Thursday's meeting goes in a space only members can read.",
        },
        {
          icon: "move",
          title: "The reading app changes",
          text: "Maya opens a different one. The club, its members and who runs it are all there. Their old posts come along too if the new app reads the same kind of thing.",
        },
      ],
    },
    gets: {
      title: "What your group gets",
      items: [
        {
          icon: "key",
          title: "A name of its own",
          text: "The group has a handle that works in every app, the same way yours does.",
        },
        {
          icon: "lock",
          title: "Spaces for members only",
          text: "Plans, chats and photos can stay inside the group, and the group decides who reads them. Members-only isn't the same as encrypted: the group's host can read them too.",
        },
        {
          icon: "move",
          title: "A way out",
          text: "If an app goes downhill, open another that supports groups. Nobody has to find everyone again.",
        },
        {
          icon: "people",
          title: "No new accounts",
          text: "Anyone with a Bluesky account can join, or with any other account on the atmosphere.",
        },
      ],
    },
    start: {
      steps: [
        {
          title: "Pick an app that supports groups",
          text: "The projects directory lists the ones that work today.",
          href: "/projects/",
          link: "See projects",
        },
        {
          title: "Start the group and invite people",
          text: "Use the handles they already have.",
        },
        {
          title: "Try a second app together",
          text: "Your group will already be there.",
        },
      ],
      note: "Open Social is a proposal, and only a few apps support it so far.",
    },
  },
  {
    slug: "community-organizers",
    label: "Organizers",
    tone: "field",
    door: {
      title: "Community organizers",
      text: "Cafés, clubs, volunteer groups and local organizations. Roles, rules and members-only spaces, in a group you can move to another host.",
    },
    word: { text: "Community organizers", wdth: 56, wght: 760, em: 8.17 },
    cloud: { members: 30, seed: 57 },
    hero: {
      title: "Run your community without renting it from a platform.",
      lede: "Plenty of groups run on a chat server, a social page and a spreadsheet, each with its own member list. An Open Social group keeps one list of members, roles and rules, and every app that supports the standard reads from it.",
    },
    group: COFFEE_SHOP,
    story: {
      title: "Matchbox Coffee Shop",
      intro: "A made-up neighborhood café, to show how it works.",
      beats: [
        {
          icon: "key",
          title: "Roles for owners, staff and regulars",
          text: "The owners set the rules. Staff post the week's events and keep the board tidy. Regulars can RSVP and post.",
        },
        {
          icon: "lock",
          title: "A board for regulars only",
          text: "The open mic sign-up, lost and found and book swaps live in a space only members can read. The public sees the café's profile and its rules.",
        },
        {
          icon: "calendar",
          title: "One member list, several apps",
          text: "An events app runs open mic night and a photo app holds the latte art contest. Someone joins once and they're in both.",
        },
        {
          icon: "move",
          title: "Moving hosts",
          text: "The group is an account like anyone's, so it isn't tied to the host it started on. Moving to another one, members and roles and all, is part of the design.",
        },
      ],
    },
    gets: {
      title: "What you get as an organizer",
      items: [
        {
          icon: "people",
          title: "Choose how people join",
          text: "Open to anyone, ask to join, or invite only.",
        },
        {
          icon: "key",
          title: "Roles you define",
          text: "Decide who can invite people, who moderates and who changes the group's settings.",
        },
        {
          icon: "chat",
          title: "Rules and reports in one place",
          text: "Members report problems to the group, and moderators see every report together.",
        },
        {
          icon: "move",
          title: "A group you can move",
          text: "Change hosts without starting over. It's early, and the reference host is the first to do it.",
        },
      ],
    },
    start: {
      steps: [
        {
          title: "Choose where the group lives",
          text: "Start it in an app that supports groups, or on a group host. The projects list has both.",
          href: "/projects/",
          link: "See projects",
        },
        {
          title: "Set up roles first",
          text: "Add a second admin and a recovery key before you invite anyone.",
        },
        {
          title: "Bring your people in",
          text: "Invite them by handle, or let them ask to join. They use the accounts they already have, like their Bluesky one.",
        },
      ],
      note: "Open Social is a proposal, and the tools for running a group are early. Some of them won't work yet.",
    },
  },
  {
    slug: "app-makers",
    label: "Builders",
    tone: "sky",
    door: {
      title: "App makers",
      text: "Add groups to your app without building membership, roles and invites from scratch. People arrive with their groups.",
    },
    word: { text: "App makers", wdth: 151, wght: 1000, em: 8.1 },
    cloud: { members: 24, seed: 74 },
    hero: {
      title: "Your users already have groups. Let them bring them.",
      lede: "Groups need membership, invites, roles and moderation, and every app that builds its own keeps its groups to itself. Open Social defines them once, as atproto lexicons, so a running app can add run clubs without building a social network.",
    },
    group: RUN_CLUB,
    story: {
      title: "Adding run clubs to a running app",
      intro: "A made-up app, to show the usual pattern.",
      beats: [
        {
          icon: "people",
          title: "Find the groups a runner is already in",
          text: "When someone signs in, check which groups they belong to and offer those before asking them to make a new one.",
        },
        {
          icon: "key",
          title: "Ask for the access you need",
          text: "Sign in with OAuth and request a group permission set. People see a consent screen that names what you're asking for.",
        },
        {
          icon: "run",
          title: "Write runs into the club's space",
          text: "A club's weekly runs are records in a space only members can read. Any other app that reads that kind of record can show them too.",
        },
        {
          icon: "lock",
          title: "Keep members-only content members-only",
          text: "Spaces decide who can read. They aren't encryption. When someone leaves a club, stop showing them its content.",
        },
      ],
    },
    gets: {
      title: "What you get",
      items: [
        {
          icon: "people",
          title: "Groups that already exist",
          text: "Start with the groups people are already in, not an empty screen.",
        },
        {
          icon: "key",
          title: "Membership and roles, written down",
          text: "Joining, invites, roles and permissions are in the standard, so you build to it instead of designing your own.",
        },
        {
          icon: "code",
          title: "Lexicons you can read",
          text: "Every record and method is a published schema.",
        },
        {
          icon: "globe",
          title: "Room to be different",
          text: "Your app decides what a group looks like and does. The group itself stays the same everywhere.",
        },
      ],
    },
    start: {
      steps: [
        {
          title: "Learn the model",
          text: "How a group, its spaces and its roles fit together, on one page.",
          href: "/docs/core-concepts/",
          link: "Core concepts",
        },
        {
          title: "Build against it",
          text: "Signing in, finding a person's groups, reading a space and writing records, with code.",
          href: "/docs/build/",
          link: "Build an app",
        },
        {
          title: "Already have an app?",
          text: "What it takes to add groups to one that's running, with Grain as the example.",
          href: "/docs/build/existing-app/",
          link: "Adding groups to an existing app",
        },
        {
          title: "Browse the lexicons",
          text: "One page per schema, made from the published records.",
          href: "/reference/lexicons/",
          link: "Lexicons",
        },
        {
          title: "See what others have built",
          text: "The projects directory has apps to learn from.",
          href: "/projects/",
          link: "Projects",
        },
      ],
      note: "The standard is a proposal and builds on the atproto spaces alpha, so expect changes.",
    },
  },
];

export function getAudience(slug: string): Audience | undefined {
  return AUDIENCES.find((a) => a.slug === slug);
}

// Each audience's page sits at the top of the site, at its slug:
// /app-makers/, /community-organizers/, /friends-and-family/.
export function audienceHref(a: Pick<Audience, "slug">): string {
  return `/${a.slug}/`;
}

// The two ways in the landing page directions offer, in the order they offer
// them.
export const WAYS_IN: Audience[] = ["app-makers", "community-organizers"].flatMap((slug) =>
  AUDIENCES.filter((a) => a.slug === slug),
);

// What comes along when a group opens another app, said the same way on
// every audience page. The longer version is /docs/what-travels/.
export const TRAVELS = [
  {
    title: "Comes along on its own",
    text: "The group's name and account, its profile and rules, who's in it and what roles they hold.",
  },
  {
    title: "Follows when the next app reads the same kind of thing",
    text: "Posts, photos, events and chat. Two calendar apps can share a calendar; a photo app won't show the forum.",
  },
  {
    title: "Stays behind",
    text: "Each app's own settings, and anything an app keeps to itself.",
  },
];
