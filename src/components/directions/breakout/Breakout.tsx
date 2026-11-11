"use client";

import { Audiences } from "./Audiences";
import s from "./breakout.module.css";
import { Ending } from "./Ending";
import { Grid, Head } from "./Frame";
import { flex } from "./fonts";
import { Opening } from "./Opening";
import { Anywhere, Numbers, Once } from "./Statements";
import { useScene } from "./useScene";

// Breakout: a kinetic type poster. The page is a Swiss grid made visible,
// and every section is one big statement with its own type behavior, driven
// by scroll. All copy here is placeholder, a draft for Dame to rewrite.
// BreakoutPlays is the same poster playing on its own.

export function Breakout() {
  return (
    <main className={`${flex.variable} ${s.root}`}>
      <Grid />
      <Head href="/directions/breakout/">
        <Progress />
      </Head>
      <Opening />
      <Once />
      <Anywhere />
      <Numbers />
      <Audiences />
      <Ending />
    </main>
  );
}

// A thin bar along the bottom of the head for how far down the page you are.
function Progress() {
  const bar = useScene<HTMLSpanElement>("page", (p, el) => {
    el.style.setProperty("--page", p.toFixed(4));
  });
  return <span ref={bar} className={s.progress} aria-hidden="true" />;
}
