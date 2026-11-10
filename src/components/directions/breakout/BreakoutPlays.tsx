import { Audiences } from "./Audiences";
import s from "./breakout.module.css";
import { Ending } from "./Ending";
import { Grid, Head } from "./Frame";
import { flex } from "./fonts";
import { OpeningPlays } from "./OpeningPlays";
import { AnywherePlays, Numbers, Once } from "./Statements";

// Breakout, playing on its own: the same kinetic type poster, without the
// scrolling doing the work. The page scrolls like any other page, a screen at
// a time, and nothing is pinned in place or moves sideways as you go down. The
// box opens by itself, and each statement plays once when you reach it. All
// copy here is placeholder, a draft for Dame to rewrite.

export function BreakoutPlays() {
  return (
    <main className={`${flex.variable} ${s.root}`}>
      <Grid />
      <Head href="/directions/breakout-plays/" />
      <OpeningPlays />
      <Once plays />
      <AnywherePlays />
      <Numbers plays />
      <Audiences />
      <Ending plays />
    </main>
  );
}
