import { Roboto_Flex, Roboto_Mono } from "next/font/google";

// The site's one typeface. Roboto Flex is variable on width (25 to 151) and
// weight (100 to 1000), and Liftoff and every page after it set their type by
// moving along those two axes. Optical size keeps the giant settings tight and
// the small ones open.
export const flex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
  variable: "--font-flex",
  display: "swap",
});

// Code only: the docs' examples and the lexicon reference. Not for numbers or
// notes. It isn't preloaded, so pages without code never fetch it.
export const code = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-code",
  display: "swap",
  preload: false,
});
