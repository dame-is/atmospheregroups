// The audiences: the doors on the landing page and the pages behind them.
// Draft copy, for Dame to rewrite. The groups in each story are made up.
//
// The landing page directions offer two ways in, app makers first and then
// community organizers (WAYS_IN, at the bottom). Friends and family keeps its
// page, and the first pass at a landing page still has a door to it.

import type { IconName } from "@/components/Icon";
import { BOOK_CLUB, COFFEE_SHOP, type ExampleGroup, RUN_CLUB } from "./groups";

export interface Audience {
  slug: string;
  label: string;
  tone: "sunrise" | "field" | "sky";
  door: { title: string; text: string };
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
    hero: {
      title: "Keep your people together, whichever app you're in.",
      lede: "Most group chats live inside one company's app. When that app adds ads or changes hands, the group starts over somewhere else. A group on Open Social has its own account, so it carries on when you switch apps.",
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
          text: "Maya opens a different one. The club, its members and who runs it are all there, along with anything the new app knows how to read.",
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
          text: "Plans, chats and photos can stay inside the group. The group decides who reads them.",
        },
        {
          icon: "move",
          title: "A way out",
          text: "If an app goes downhill, open another. Nobody starts over.",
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
      note: "Open Social is new, and only a few apps support it so far.",
    },
  },
  {
    slug: "organizers",
    label: "Organizers",
    tone: "field",
    door: {
      title: "Community organizers",
      text: "Cafés, clubs, volunteer groups and local organizations. Roles, rules and members-only spaces, in a group you can move to another host.",
    },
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
          text: "When the café outgrows its host, the group moves to another one, and its handle and members go with it.",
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
          text: "Change hosts and keep your handle and your members.",
        },
      ],
    },
    start: {
      steps: [
        {
          title: "Choose where the group lives",
          text: "Start it in an app or on a group host. The directory lists both.",
          href: "/projects/",
          link: "See projects",
        },
        {
          title: "Set up roles first",
          text: "Add a second admin and a recovery key before you invite anyone.",
        },
        {
          title: "Bring your people in",
          text: "Invite them by handle, or let them ask to join.",
        },
      ],
      note: "Open Social is a proposal, and the tools for running a group are early. Some of them won't work yet.",
    },
  },
  {
    slug: "builders",
    label: "Builders",
    tone: "sky",
    door: {
      title: "App makers",
      text: "Add groups to your app without building membership, roles and invites from scratch. People arrive with their groups.",
    },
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
          title: "Read the standard",
          text: "Start with how a group, its spaces and its roles fit together.",
          href: "/docs/",
          link: "Docs",
        },
        {
          title: "Browse the lexicons",
          text: "One page per schema, generated from the published records.",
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

// The two ways in the landing page directions offer, in the order they offer
// them.
export const WAYS_IN: Audience[] = ["builders", "organizers"].flatMap((slug) =>
  AUDIENCES.filter((a) => a.slug === slug),
);
