"use client";

import { useEffect } from "react";

// Sends the browser on to `to` in a static build. The meta refresh (React hoists it into <head>)
// works as the HTML loads, with or without JS; the effect covers client-side navigation, where no
// new HTML loads. Both replace the history entry, so Back skips this page. Next's redirect() can't
// do this: in a static export it writes an empty page with no meta refresh that moves only once
// its JS has loaded.
export function Redirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to + window.location.hash);
  }, [to]);
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      {/* Runs during parsing, so the #section survives if the meta refresh beats the effect. */}
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input
        dangerouslySetInnerHTML={{
          __html: `location.replace(${JSON.stringify(to)}+location.hash)`,
        }}
      />
    </>
  );
}
