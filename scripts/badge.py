# Draws the works-with badge (/docs/build/badge/) as SVG files in
# public/badge/: the long one, with the standard's name, and the short one,
# each in a day and a night version. The words are drawn as outlines in Roboto
# Flex, so the badge looks the same on any site, whatever fonts it has.
#
# The outlines come from the share picture's fixed instances of Roboto Flex
# (assets/share/, made by scripts/share-fonts.py): "brand" is the name as the
# running head sets it, and "text" is the small line above it. The name is
# read from src/lib/site.ts. The files it writes are committed, so the build
# doesn't need this. Run it again when the name changes; the badge page stops
# the build until you do (src/lib/badge.ts):
#
#   pip install fonttools uharfbuzz
#   python3 scripts/badge.py

import re
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "share"
OUT = ROOT / "public" / "badge"

# The day's paper and ink, and the sky for the mark's dot (src/app/site.css).
PAPER = (0xF1, 0xEE, 0xE6)
INK = (0x12, 0x12, 0x11)
SKY = "#2a5cf0"

# The mark (src/components/site/Mark.tsx): three sheets of cut paper, in the
# same 22 by 14 box. The back two are the front's color mixed into the ground.
MARK = {
    "back": (0.42, '<circle cx="5" cy="11" r="4"/><circle cx="11" cy="7" r="6"/>'
             '<circle cx="18" cy="10" r="5"/><rect x="5" y="11" width="13" height="4"/>'),
    "middle": (0.70, '<circle cx="5.22" cy="12.04" r="2.96"/><circle cx="9.66" cy="9.08" r="4.44"/>'
               '<circle cx="14.84" cy="11.3" r="3.7"/><rect x="5.22" y="12.04" width="9.62" height="2.96"/>'),
    "front": (1.0, '<circle cx="11.9" cy="13" r="2"/><circle cx="14.9" cy="11" r="3"/>'
              '<circle cx="18.4" cy="12.5" r="2.5"/><rect x="11.9" y="13" width="6.5" height="2"/>'),
}


def site_name() -> str:
    found = re.search(r'^\s*name: "([^"]+)"', (ROOT / "src" / "lib" / "site.ts").read_text(), re.M)
    if not found:
        raise SystemExit("No name in src/lib/site.ts")
    return found.group(1)


def num(v: float) -> str:
    return f"{v:.2f}".rstrip("0").rstrip(".")


def hex_of(rgb) -> str:
    return "#" + "".join(f"{round(c):02x}" for c in rgb)


def mix(fg, bg, amount: float) -> str:
    return hex_of(tuple(f * amount + b * (1 - amount) for f, b in zip(fg, bg)))


class Face:
    """One fixed instance of Roboto Flex, for setting a line as outlines."""

    def __init__(self, name: str):
        path = FONTS / f"RobotoFlex-{name}.ttf"
        self.font = TTFont(path)
        self.glyphs = self.font.getGlyphSet()
        self.order = self.font.getGlyphOrder()
        self.upm = self.font["head"].unitsPerEm
        self.cap = self.font["OS/2"].sCapHeight / self.upm
        self.hb = hb.Font(hb.Face(hb.Blob(path.read_bytes())))

    def line(self, text: str, size: float, x: float, baseline: float):
        """The line as one path, and how wide it is."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        scale = size / self.upm
        pen = SVGPathPen(self.glyphs, ntos=num)
        advance = 0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            name = self.order[info.codepoint]
            gx = x + (advance + pos.x_offset) * scale
            gy = baseline - pos.y_offset * scale
            self.glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, gx, gy)))
            advance += pos.x_advance
        return pen.getCommands(), advance * scale


def mark(x: float, y: float, height: float, fg, bg) -> str:
    scale = height / 14
    parts = [f'<g fill="{mix(fg, bg, amount)}">{shapes}</g>' for amount, shapes in MARK.values()]
    parts.append(f'<circle fill="{SKY}" cx="14.9" cy="11.4" r="1.5"/>')
    return (
        f'<g transform="translate({num(x)} {num(y)}) scale({num(scale)}) translate(-1 -1)">'
        + "".join(parts)
        + "</g>"
    )


def svg(width: float, height: float, title: str, fg, bg, body: str) -> str:
    w, h = round(width), round(height)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
        f'role="img" aria-label="{title}"><title>{title}</title>'
        f'<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" fill="{hex_of(bg)}" stroke="{hex_of(fg)}"/>'
        f"{body}</svg>\n"
    )


def long_badge(name: str, brand: Face, text: Face, fg, bg) -> str:
    # 44 high: the mark, then "Works with" over the name, as tall above the
    # first line's capitals as below the name's baseline.
    height, pad = 44, 9.7
    x = 12 + 30 + 11
    first = pad + text.cap * 12.5
    second = height - pad
    small, small_w = text.line("Works with", 12.5, x, first)
    big, big_w = brand.line(name, 15, x, second)
    width = x + max(small_w, big_w) + 14
    color = hex_of(fg)
    body = (
        mark(12, (height - 30 * 14 / 22) / 2, 30 * 14 / 22, fg, bg)
        + f'<path fill="{color}" d="{small}"/><path fill="{color}" d="{big}"/>'
    )
    return svg(width, height, f"Works with {name}", fg, bg, body)


def short_badge(brand: Face, fg, bg) -> str:
    # 28 high: the mark and one line, its capitals centered.
    height = 28
    x = 9 + 22 + 8
    baseline = (height + brand.cap * 13.5) / 2
    words, words_w = brand.line("Works with groups", 13.5, x, baseline)
    width = x + words_w + 10
    body = mark(9, 7, 14, fg, bg) + f'<path fill="{hex_of(fg)}" d="{words}"/>'
    return svg(width, height, "Works with groups", fg, bg, body)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    name = site_name()
    brand, text = Face("brand"), Face("text")
    files = {
        "badge.svg": long_badge(name, brand, text, INK, PAPER),
        "badge-dark.svg": long_badge(name, brand, text, PAPER, INK),
        "badge-short.svg": short_badge(brand, INK, PAPER),
        "badge-short-dark.svg": short_badge(brand, PAPER, INK),
    }
    for file, content in files.items():
        (OUT / file).write_text(content)
        print(f"public/badge/{file}  {len(content)} bytes")


if __name__ == "__main__":
    main()
