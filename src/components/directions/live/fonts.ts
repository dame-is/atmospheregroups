import { Bricolage_Grotesque } from "next/font/google";

// The one extra face, for app wordmarks. Its width and optical size axes let
// each app look like it came from a different maker.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});
