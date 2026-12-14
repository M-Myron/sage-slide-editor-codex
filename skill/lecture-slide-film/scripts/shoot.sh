#!/bin/bash
# Photograph the holds of a lecture with headless Google Chrome (no Playwright browser needed).
#   bash shoot.sh <talk-folder> [hold numbers...]      PNGs (960x540) land in <talk>/build/shots/NN.png
set -e
T="$(cd "$1" && pwd -P)"; shift
HERE="$(cd "$(dirname "$0")" && pwd -P)"; TALKC="$HERE/../../academic-talk-film/scripts/talkc.sh"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
bash "$TALKC" build "$T" >/dev/null
mkdir -p "$T/build/shots"
bash "$TALKC" layout "$T" | while read -r n at label; do
  if [ $# -gt 0 ]; then case " $* " in *" $n "*) ;; *) continue ;; esac; fi
  out="$T/build/shots/$(printf '%02d' "$n").png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=0.5 --window-size=1920,1080 \
    --virtual-time-budget=4000 --screenshot="$out" "file://$T/build/index.html?t=$at&capture" >/dev/null 2>&1
  echo "$n $at $label"
done
