#!/bin/bash
# Publish one lecture into a course website: validate it, build the single self-contained film
# (talkc publish, which also makes it behave on phones and tablets), copy it to
# <slides-dir>/films/<NN-slug>.html and, if it does not exist yet, write the page
# <slides-dir>/<NN-slug>.md that embeds it (MkDocs Material markup; edit the template for another
# site generator).
#   bash publish-lecture.sh <NN-slug>.talk <site>/docs/slides "Lecture N: Lecture Title"
set -e
T="$(cd "$1" && pwd -P)"; SLIDES="${2:?the site folder that holds the slide pages, for example docs/slides}"; TITLE="${3:-Lecture}"
SLUG="$(basename "$T" .talk)"
HERE="$(cd "$(dirname "$0")" && pwd -P)"; TALKC="$HERE/../../academic-talk-film/scripts/talkc.sh"
bash "$TALKC" validate "$T"
bash "$TALKC" publish "$T" "$SLUG"
mkdir -p "$SLIDES/films"
cp "$T/build/public/$SLUG.html" "$SLIDES/films/$SLUG.html"
if [ ! -f "$SLIDES/$SLUG.md" ]; then
  cat > "$SLIDES/$SLUG.md" <<PAGE
---
title: "$TITLE"
---

# $TITLE

<div class="slide-frame"><iframe src="../films/$SLUG.html" title="$TITLE slides" allowfullscreen loading="lazy"></iframe></div>

<p class="slide-help">Click the slides, then press <b>Space</b> or <b>→</b> to advance and <b>←</b> to go back. <a class="md-button" href="../films/$SLUG.html" target="_blank">Open full screen</a></p>
PAGE
fi
echo "published $SLUG -> $SLIDES/films/$SLUG.html"
