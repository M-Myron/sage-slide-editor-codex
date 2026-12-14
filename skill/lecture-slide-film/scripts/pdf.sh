#!/bin/bash
# Make the downloadable PDF of a lecture: one page per hold (each slide in its finished state).
#   bash pdf.sh <NN-slug>.talk <out-dir>      writes <out-dir>/<NN-slug>.pdf (for a course site: docs/slides/pdfs)
# Frames are photographed with headless Google Chrome, like shoot.sh, then joined with Pillow
# (python3 -m pip install pillow). Run it after publish-lecture.sh whenever a deck changes.
set -e
T="$(cd "$1" && pwd -P)"; SLUG="$(basename "$T" .talk)"
HERE="$(cd "$(dirname "$0")" && pwd -P)"
OUT="${2:?the folder to write the PDF into}"; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd -P)"
TALKC="$HERE/../../academic-talk-film/scripts/talkc.sh"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
bash "$TALKC" build "$T" >/dev/null
bash "$TALKC" layout "$T" | while read -r n at label; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1920,1080 \
    --virtual-time-budget=4000 --user-data-dir="$TMP/chrome" --screenshot="$TMP/$(printf '%03d' "$n").png" \
    "file://$T/build/index.html?t=$at&capture" >/dev/null 2>&1
done
python3 - "$TMP" "$OUT/$SLUG.pdf" <<'PY'
import glob, sys
from PIL import Image
pages = [Image.open(f).convert("RGB").resize((1440, 810), Image.LANCZOS) for f in sorted(glob.glob(sys.argv[1] + "/*.png"))]
assert pages, "no frames were photographed"
pages[0].save(sys.argv[2], save_all=True, append_images=pages[1:], resolution=144, quality=72, optimize=True)
print("%s: %d pages" % (sys.argv[2].split("/")[-1], len(pages)))
PY
