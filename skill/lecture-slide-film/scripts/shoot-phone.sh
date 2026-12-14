#!/bin/bash
# Photograph a published film the way a phone shows it: a narrow upright window, a wide short
# one, and the small frame it gets when embedded in a course page. Look at all three before
# calling a lecture published: the slide must fit, and the start hint must stay inside the window.
#   bash shoot-phone.sh <published-film.html> [out-dir]
# Headless Chrome cannot go narrower than 500px, so this is a narrow-window check, not a device
# test; text inflation and double-tap zoom only show on a real phone or tablet.
set -e
[ -f "$1" ] || { echo "shoot-phone: no such film: $1" >&2; exit 1; }
F="$(cd "$(dirname "$1")" && pwd -P)/$(basename "$1")"; OUT="${2:-$(dirname "$F")}"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
B="$(basename "$F" .html)"
for spec in "upright 500 900" "sideways 844 390" "embedded 500 281"; do
  set -- $spec
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size="$2,$3" --virtual-time-budget=6000 \
    --screenshot="$OUT/$B-phone-$1.png" "file://$F" >/dev/null 2>&1
  echo "$OUT/$B-phone-$1.png"
done
