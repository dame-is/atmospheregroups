// The made-up apps in "Same group, every app." (src/components/audience/
// EveryApp.tsx), on the organizers page and on the landing page: Matchbox
// Coffee Shop in one app after another, on a phone. The apps, their names, their marks and
// everything in them are made up; only the books in Dogear are real. The names
// haven't been checked against real apps yet, so check them before the site
// is public, and rename any that turn out to be taken. A draft for Dame to
// rewrite, like the words in the apps themselves (src/components/audience/
// apps.tsx).
//
// `kind` is said beside the phone and `short` under it, by the app's name.
// `says` is what the app shows, read out for anyone who can't see it.
//
// DEMO_APPS_NOTE is said under the row of apps, small, so nobody takes them
// for real apps that support the standard. The real ones are in the directory
// (src/content/projects.ts). Dame's words, 2026-11-30.

export type DemoAppKey = "showbill" | "pinhole" | "dogear" | "natter" | "legwork";

export interface DemoApp {
  key: DemoAppKey;
  name: string;
  kind: string;
  short: string;
  says: string;
}

export const DEMO_APPS_NOTE = "Apps shown are fictional and for illustration only.";

export const DEMO_APPS: DemoApp[] = [
  {
    key: "showbill",
    name: "Showbill",
    kind: "An events app",
    short: "Events",
    says: "In Showbill, an events app: open mic night on Friday at 8 pm, with 41 going and 14 signed up to play.",
  },
  {
    key: "pinhole",
    name: "Pinhole",
    kind: "A photos app",
    short: "Photos",
    says: "In Pinhole, a photos app: the latte art contest, 24 entries, with voting open until Sunday.",
  },
  {
    key: "dogear",
    name: "Dogear",
    kind: "A book tracker",
    short: "Books",
    says: "In Dogear, a book tracker: the café's pick for December, Piranesi, with 38 regulars reading it, and the books on the café's swap shelf.",
  },
  {
    key: "natter",
    name: "Natter",
    kind: "A chat app",
    short: "Chat",
    says: "In Natter, a chat app: the regulars talking about oat milk and Friday's open mic.",
  },
  {
    key: "legwork",
    name: "Legwork",
    kind: "A fitness tracker",
    short: "Fitness",
    says: "In Legwork, a fitness tracker: the café's Saturday run, 5 km from the door, and who has run the most this week.",
  },
];
