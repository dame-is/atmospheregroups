import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fit, SHARE, SHARE_SIZE as size } from "@/lib/share";

// The share picture: what a link to the site shows when it's shared, on every
// page until a page has its own (the root layout names it, with its alt text).
// It's drawn at build time from the copy (src/lib/share.ts), so it changes when
// the words it repeats change: the name beside the mark, the landing page's
// headline once the group is set free, and the line under the name in the
// foot, on a band of sky over a strip of field. Its type is Roboto Flex, fixed
// at the settings in scripts/share-fonts.py. Each line is fitted to its space,
// and the build stops if one can't fit.
//
// It's a route at /share.png rather than Next's opengraph-image convention,
// which writes a file with no extension: a static host can't tell that's a
// PNG, and with trailing slashes on, it sends the address on to one with a
// slash after it, which doesn't exist.

export const dynamic = "force-static";

const font = (name: string) =>
  readFileSync(join(process.cwd(), `assets/share/RobotoFlex-${name}.ttf`));
const FONTS = {
  display: font("display"),
  brand: font("brand"),
  text: font("text"),
};

// The site's colors (src/app/site.css), by day. The mark's back and middle
// sheets are the ink mixed into the paper, 42% and 70%, as in its stylesheet.
const PAPER = "#f1eee6";
const INK = "#121211";
const SKY = "#2a5cf0";
const FIELD = "#14864a";
const BACK = "#93928d";
const MIDDLE = "#555451";

// Where everything goes, in px: the margin, the band of sky and the strip of
// field across the bottom, and the room the headline has above the band.
const SIDE = 62;
const BAND = 107;
const STRIP = 63;
const HEAD_TOP = 140;
const HEAD_GAP = 36;

export function GET() {
  const room = size.height - BAND - STRIP - HEAD_TOP - HEAD_GAP;
  const width = size.width - 2 * SIDE;
  const name = fit("brand", SHARE.name, {
    w: width - 72,
    h: 46,
    most: 34,
    least: 22,
    lead: 1.2,
    lines: 1,
  });
  const head = fit("display", SHARE.headline, {
    w: width,
    h: room,
    most: 150,
    least: 52,
    lead: 0.94,
  });
  const line = fit("text", SHARE.line, {
    w: width,
    h: BAND - 30,
    most: 30,
    least: 20,
    lead: 1.25,
    lines: 1,
  });

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: PAPER,
        color: INK,
      }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gap: 20, padding: `48px ${SIDE + 2}px 0` }}
      >
        <svg width="50" height="32" viewBox="1 1 22 14" aria-hidden="true">
          <g fill={BACK}>
            <circle cx="5" cy="11" r="4" />
            <circle cx="11" cy="7" r="6" />
            <circle cx="18" cy="10" r="5" />
            <rect x="5" y="11" width="13" height="4" />
          </g>
          <g fill={MIDDLE}>
            <circle cx="5.22" cy="12.04" r="2.96" />
            <circle cx="9.66" cy="9.08" r="4.44" />
            <circle cx="14.84" cy="11.3" r="3.7" />
            <rect x="5.22" y="12.04" width="9.62" height="2.96" />
          </g>
          <g fill={INK}>
            <circle cx="11.9" cy="13" r="2" />
            <circle cx="14.9" cy="11" r="3" />
            <circle cx="18.4" cy="12.5" r="2.5" />
            <rect x="11.9" y="13" width="6.5" height="2" />
          </g>
          <circle fill={SKY} cx="14.9" cy="11.4" r="1.5" />
        </svg>
        <span style={{ fontFamily: "Brand", fontSize: name.size }}>{SHARE.name}</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          flexGrow: 1,
          padding: `0 ${SIDE}px ${HEAD_GAP}px`,
        }}
      >
        {head.lines.map((text) => (
          <span
            key={text}
            style={{
              fontFamily: "Display",
              fontSize: head.size,
              lineHeight: 0.94,
              whiteSpace: "nowrap",
            }}
          >
            {text}
          </span>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: BAND,
          padding: `0 ${SIDE + 2}px`,
          background: SKY,
          color: PAPER,
          fontFamily: "Text",
          fontSize: line.size,
        }}
      >
        {SHARE.line}
      </div>
      <div style={{ display: "flex", height: STRIP, background: FIELD }} />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Display", data: FONTS.display, style: "normal" },
        { name: "Brand", data: FONTS.brand, style: "normal" },
        { name: "Text", data: FONTS.text, style: "normal" },
      ],
    },
  );
}
