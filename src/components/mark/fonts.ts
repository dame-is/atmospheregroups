import {
  Bagel_Fat_One,
  Big_Shoulders,
  Bricolage_Grotesque,
  Bungee,
  DM_Serif_Display,
  Fraunces,
  Permanent_Marker,
  Pixelify_Sans,
  Shrikhand,
  Syne,
  Unbounded,
} from "next/font/google";

// The faces a group can set its mark in. Like every next/font face they're
// downloaded at build time and served from the site. None is preloaded: a
// browser only fetches the ones a mark on the page uses. Instrument Serif,
// Geist and Geist Mono come from the root layout.

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--mk-fraunces",
  preload: false,
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--mk-dmserif",
  preload: false,
});
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--mk-bricolage",
  preload: false,
});
const syne = Syne({ subsets: ["latin"], variable: "--mk-syne", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--mk-unbounded", preload: false });
// next/font has no metrics to build a fallback for this one.
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--mk-shoulders",
  preload: false,
  adjustFontFallback: false,
});
const bungee = Bungee({
  subsets: ["latin"],
  weight: "400",
  variable: "--mk-bungee",
  preload: false,
});
const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--mk-shrikhand",
  preload: false,
});
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--mk-marker",
  preload: false,
});
const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--mk-pixel", preload: false });
const bagel = Bagel_Fat_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--mk-bagel",
  preload: false,
});

// Put on any element that holds a mark, so the font variables resolve.
export const markFontVars = [
  fraunces,
  dmSerif,
  bricolage,
  syne,
  unbounded,
  shoulders,
  bungee,
  shrikhand,
  marker,
  pixel,
  bagel,
]
  .map((f) => f.variable)
  .join(" ");
