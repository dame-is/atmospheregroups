# Makes the share picture's fonts (src/app/share.png/route.tsx): fixed
# instances of Roboto Flex, the site's typeface, set the way the picture sets
# it. The picture is drawn at build time by Next's ImageResponse, which can't
# move a variable font along its axes, so it needs one file for each setting.
# Alongside them, widths.json holds each character's width in each font, which
# the picture uses to fit its words to their space.
#
# The files it writes are committed, so the build doesn't need this. Run it
# again only when the picture's type changes, after changing INSTANCES:
#
#   pip install fonttools brotli
#   python3 scripts/share-fonts.py
#
# Roboto Flex is under the SIL Open Font License; its notice is in
# assets/share/OFL.txt.

import io
import json
import re
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / "assets" / "share"
CSS = (
    "https://fonts.googleapis.com/css2?family=Roboto+Flex:"
    "opsz,wdth,wght@8..144,25..151,100..1000"
)
# A current browser, so Google sends the variable font as WOFF2.
AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)

# Each setting the picture uses: the headline, the name beside the mark (as
# in the running head), and the line on the sky band.
INSTANCES = {
    "display": {"opsz": 144, "wdth": 151, "wght": 1000},
    "brand": {"opsz": 34, "wdth": 151, "wght": 820},
    "text": {"opsz": 30, "wdth": 100, "wght": 420},
}


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": AGENT})
    with urllib.request.urlopen(req) as res:
        return res.read()


def latin_font() -> bytes:
    css = get(CSS).decode()
    # The block for Latin, the one whose range starts at U+0000.
    for block in css.split("@font-face"):
        if "U+0000-00FF" in block:
            url = re.search(r"url\((https://[^)]+)\)", block)
            if url:
                return get(url.group(1))
    raise SystemExit("No Latin Roboto Flex in Google Fonts' CSS")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    source = latin_font()
    widths = {}
    for name, axes in INSTANCES.items():
        font = TTFont(io.BytesIO(source))
        # Pin every axis: the ones named here where they're set, the rest at
        # their defaults.
        pins = {a.axisTag: axes.get(a.axisTag, a.defaultValue) for a in font["fvar"].axes}
        fixed = instancer.instantiateVariableFont(font, pins)
        fixed.flavor = None
        fixed.save(OUT / f"RobotoFlex-{name}.ttf")
        upm = fixed["head"].unitsPerEm
        hmtx = fixed["hmtx"]
        widths[name] = {
            chr(code): round(hmtx[glyph][0] / upm, 4)
            for code, glyph in sorted(fixed.getBestCmap().items())
            if code >= 0x20
        }
    (OUT / "widths.json").write_text(json.dumps(widths, ensure_ascii=False) + "\n")
    for f in sorted(OUT.iterdir()):
        print(f"{f.name}  {f.stat().st_size} bytes")


if __name__ == "__main__":
    main()
