// The audiences: the doors on the landing page and the pages behind them.
// Draft copy, for Dame to rewrite. The groups in each story are made up.
//
// The landing page offers two ways in, app makers first and then community
// organizers (WAYS_IN, at the bottom). Friends and family keeps its page, and
// the first pass at a landing page still has a door to it.
//
// No line here should promise more than travels between apps. Who's in a
// group and their roles come along on their own; posts, photos and events
// only when the next app reads the same kind of space (/docs/what-travels/).

import type { IconName } from "@/components/Icon";
import { site } from "@/lib/site";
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
  hero: {
    title: string;
    lede: string;
    /** Whether the door's name is set across the top. It is unless this is false. */
    word?: boolean;
    /**
     * What stands beside the words: the example group's cloud, unless the page
     * has a picture of its own. "squad" is the app makers' one, someone's
     * groups coming into an app as they sign in (Squad.tsx).
     */
    picture?: "squad";
  };
  group: ExampleGroup;
  story: {
    title: string;
    beats: { icon: IconName; title: string; text: string }[];
  };
  gets: {
    title: string;
    items: { icon: IconName; title: string; text: string }[];
    /** Put what you get straight under the opening, before the story. */
    first?: boolean;
  };
  /**
   * The same group in one app after another, on a phone, after the story
   * (src/components/audience/EveryApp.tsx). Only the organizers' page has it.
   * The apps are in src/content/demo-apps.ts. `stays` is said beside the
   * phone, by the group's row. `app`, if given, is said by the app in place
   * of which app is up, so that label holds still.
   */
  apps?: { title: string; lede: string; stays: string; app?: string };
  /**
   * Moving day after the apps: the group moves to another host and keeps
   * everyone, the part the landing page had until the launch took it off
   * (src/components/directions/liftoff/MovingDay.tsx). Only the organizers'
   * page has it.
   */
  moving?: boolean;
  start: {
    steps: { title: string; text: string; href?: string; link?: string }[];
    note: string;
  };
}

export const AUDIENCES: Audience[] = [
  {
    slug: "friends",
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
      lede: "Most group chats live inside one company's app. When that app adds ads or changes hands, the group starts over somewhere else. An atmosphere group has an account of its own, so who's in it carries on when you switch apps.",
    },
    group: BOOK_CLUB,
    story: {
      title: "Overdue Book Club, nine years in",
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
      note: "Atmosphere Groups is in beta, and only a few apps support it so far.",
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
    word: { text: "Community organizers", wdth: 56, wght: 760, em: 8.17 },
    cloud: { members: 30, seed: 57 },
    hero: {
      title: "Run your community without renting it from a platform.",
      lede: "Plenty of groups run on a chat server, a social page and a spreadsheet, each with its own member list. An atmosphere group keeps one list of members, roles and rules, and every app that supports the standard reads from it.",
    },
    group: COFFEE_SHOP,
    story: {
      title: "Matchbox Coffee Shop",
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
    // The landing page shows this too, right after its opening, since
    // this page isn't part of the launch (EVERY in liftoff/copy.ts).
    apps: {
      title: "Same group, every app.",
      lede: "Matchbox Coffee Shop is its own account on the network, so any app that supports the standard can show it. Each app draws it its own way. The regulars and their roles come along, and nobody has to join again.",
      stays: "The same picture, name and regulars in every app.",
    },
    moving: true,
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
      note: "Atmosphere Groups is in beta, and the tools for running a group are early. Some of them won't work yet.",
    },
  },
  {
    slug: "makers",
    label: "Builders",
    tone: "sky",
    door: {
      title: "App makers",
      text: "Add groups to your app without building membership, roles and invites from scratch. People arrive with their groups.",
    },
    word: { text: "App makers", wdth: 151, wght: 1000, em: 8.1 },
    cloud: { members: 24, seed: 74 },
    // The landing page shows this opening too, before its doors, since this
    // page isn't part of the launch (BRING in liftoff/copy.ts).
    hero: {
      title: "Let your users bring their squad with them.",
      lede: `By implementing the ${site.name} standard into your app, you'll widen your potential user base and become a digital third space for anyone who spends time online with their friends.`,
      word: false,
      picture: "squad",
    },
    group: RUN_CLUB,
    story: {
      title: "Adding run clubs to a running app",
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
    // What you get comes first here, straight under the opening, since the
    // opening only makes the one point. Save time and less to answer for are
    // Dame's; the other two are drafts. Each claim follows the docs: core
    // concepts (the host keeps the group), moderation (each group moderates
    // its own content) and what travels.
    gets: {
      title: "What you get",
      first: true,
      items: [
        {
          icon: "code",
          title: "Save time",
          text: "Membership, invites, roles and moderation are already worked out in the standard. You build what your app does with a group, not how groups work.",
        },
        {
          icon: "lock",
          title: "Less to be responsible for",
          text: "Your users bring their own group. Its members, roles and rules are kept by the group's host, and the group moderates its own content.",
        },
        {
          icon: "move",
          title: "Nobody has to switch",
          text: "A group can add your app without leaving the ones it already uses. Its chat stays where it is, and your app shows the same members.",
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
      note: "The spec is in beta and builds on the atproto spaces alpha, so expect changes.",
    },
  },
];

export function getAudience(slug: string): Audience | undefined {
  return AUDIENCES.find((a) => a.slug === slug);
}

// Each audience's page sits at the top of the site, at its slug:
// /makers/, /organizers/, /friends/.
export function audienceHref(a: Pick<Audience, "slug">): string {
  return `/${a.slug}/`;
}

// The two ways in the landing page directions offer, in the order they offer
// them.
export const WAYS_IN: Audience[] = ["makers", "organizers"].flatMap((slug) =>
  AUDIENCES.filter((a) => a.slug === slug),
);
