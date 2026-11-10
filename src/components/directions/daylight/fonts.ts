import {
  Archivo,
  Bodoni_Moda,
  Fraunces,
  Mona_Sans,
  Sofia_Sans_Extra_Condensed,
  Young_Serif,
} from "next/font/google";

// Daylight speaks in one face, Mona Sans: every heading, sentence, button and
// caption in the page's own voice. Its width axis is what sets the big title
// apart from the text under it.
//
// The six groups in "express themselves" each bring a face of their own,
// because that is the point of that picture: a book club, a café, a run club,
// a garden, a choir and a tool library wouldn't choose the same typeface.
// Those faces appear in the groups' own homes (homes.tsx) and nowhere else.
// The book club's is Instrument Serif, which the site already loads. The
// pictured apps and FriendCorp use the device's UI font, as apps do.
export const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--dl-sans" });

// The coffee shop: a warm old-style serif, as on a shop sign.
const coffee = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--dl-coffee" });

// The run club: a grotesk set wide, heavy and italic.
const run = Archivo({
  subsets: ["latin"],
  style: "italic",
  axes: ["wdth"],
  variable: "--dl-run",
});

// The garden: a serif with its corners softened.
const garden = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--dl-garden" });

// The choir: a didone italic, as on a concert programme.
const choir = Bodoni_Moda({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  variable: "--dl-choir",
});

// The tool library: a condensed grotesk, as on a hardware shelf label.
const tools = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--dl-tools" });

export const fontVars = [sans, coffee, run, garden, choir, tools].map((f) => f.variable).join(" ");
