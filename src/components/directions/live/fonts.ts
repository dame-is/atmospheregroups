import { Archivo, Newsreader, Oswald, Space_Grotesk, Syne } from "next/font/google";

// Each app world is made by a different (made-up) company, so each gets its
// own face. Everything in the page's own voice (the group's badge, the app
// switcher, the guide, the FriendCorp pitch and the closing world) is Geist
// from the root layout, in sentence case.

// Murmur, the chat app: a techy, friendly grotesk.
export const murmurFont = Space_Grotesk({ subsets: ["latin"], variable: "--lg-murmur" });

// Daybreak, the calendar: Archivo's width axis gives tall condensed numerals
// and a wide wordmark from one family.
export const daybreakFont = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--lg-daybreak",
});

// Albedo, the photo app: a gallery face.
export const albedoFont = Syne({ subsets: ["latin"], variable: "--lg-albedo" });

// Matinee, the film diary: a condensed face, tall like a cinema marquee for
// titles and still readable small.
export const matineeFont = Oswald({ subsets: ["latin"], variable: "--lg-matinee" });

// Dogear, the books app: a book serif with real italics.
export const dogearFont = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--lg-dogear",
});

export const fontVars = [murmurFont, daybreakFont, matineeFont, albedoFont, dogearFont]
  .map((f) => f.variable)
  .join(" ");
