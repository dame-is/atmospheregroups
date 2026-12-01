# Makes the share pictures' fonts in assets/share/: one fixed instance of Roboto Flex per setting,
# because Next's ImageResponse can't set a variable font's axes. Also writes widths.json (character
# widths, for fitting words) and metrics.json (vertical metrics). Output is committed, so run it
# only after changing INSTANCES.
#
#   pip install fonttools brotli
#   python3 scripts/share-fonts.py
#
# Roboto Flex is under the SIL Open Font License; its notice is in assets/share/OFL.txt.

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

# Each setting the pictures use, matching where the site sets the same text: the giant words, the
# name as in the running head, a sentence, a lexicon's name as lexicon.module.css sets it, and the
# landing page's headline as liftoff.module.css sets it.
INSTANCES = {
    "display": {"opsz": 144, "wdth": 151, "wght": 1000},
    "brand": {"opsz": 34, "wdth": 151, "wght": 820},
    "text": {"opsz": 30, "wdth": 100, "wght": 420},
    "title": {"opsz": 96, "wdth": 100, "wght": 780},
    "strong": {"opsz": 46, "wdth": 100, "wght": 640},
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
    metrics = {}
    for name, axes in INSTANCES.items():
        font = TTFont(io.BytesIO(source))
        # Pin every axis: the ones in INSTANCES where set, the rest at their defaults.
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
        # In em: ascent and descent (the renderer centers these in the line's height), cap height
        # and x-height.
        metrics[name] = {
            "ascent": round(fixed["hhea"].ascent / upm, 4),
            "descent": round(-fixed["hhea"].descent / upm, 4),
            "cap": round(fixed["OS/2"].sCapHeight / upm, 4),
            "x": round(fixed["OS/2"].sxHeight / upm, 4),
        }
    (OUT / "widths.json").write_text(json.dumps(widths, ensure_ascii=False) + "\n")
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    for f in sorted(OUT.iterdir()):
        print(f"{f.name}  {f.stat().st_size} bytes")


if __name__ == "__main__":
    main()
