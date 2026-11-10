import {
  Alfa_Slab_One,
  Barlow_Condensed,
  Bodoni_Moda,
  Fraunces,
  Kalam,
  Mona_Sans,
  Stardos_Stencil,
} from "next/font/google";

// Daylight speaks in one face, Mona Sans: every heading, sentence, button and
// caption in the page's own voice. Its width axis is what sets the big title
// apart from the text under it.
//
// The six groups in "express themselves" each bring a face of their own,
// because that is the point of that picture: a library card, a matchbox, a
// race bib, a garden sign, a record sleeve and a tool tag don't share a
// typeface. Those faces appear on the groups' own things and nowhere else.
// The pictured apps and FriendCorp use the device's UI font, as apps do.
export const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--dl-sans" });

const book = Fraunces({ subsets: ["latin"], style: "italic", variable: "--dl-book" });
const coffee = Alfa_Slab_One({ subsets: ["latin"], weight: "400", variable: "--dl-coffee" });
const run = Barlow_Condensed({
  subsets: ["latin"],
  weight: "800",
  style: "italic",
  variable: "--dl-run",
});
const garden = Kalam({ subsets: ["latin"], weight: "700", variable: "--dl-garden" });
const choir = Bodoni_Moda({ subsets: ["latin"], style: "italic", variable: "--dl-choir" });
const tools = Stardos_Stencil({ subsets: ["latin"], weight: "700", variable: "--dl-tools" });

export const fontVars = [sans, book, coffee, run, garden, choir, tools]
  .map((f) => f.variable)
  .join(" ");
