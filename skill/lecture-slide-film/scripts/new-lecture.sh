#!/bin/bash
# Scaffold one lecture as a sage-talk/1 talk folder from assets/starter: a small working lecture
# (title, overview, warm-up, one part with a divider, an idea pane and an activity, takeaways,
# the Questions divider, references) that validates and builds. Replace its panes with the
# lecture's own, chapter by chapter.
#   bash new-lecture.sh <lectures-dir>/<NN-slug>.talk "Lecture Title" ["COP 4331C" "Course Title" "Spring 2027" "Week 3 Class I" "Dr. Kevin Moran"]
# If the course has a kit folder (<lectures-dir>/_kit with theme.css, lib/, scenes/, assets/), its
# files replace the starter's, so every lecture in the course shares one look.
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd -P)"
DEST="${1:?usage: new-lecture.sh <lectures-dir>/<NN-slug>.talk \"Lecture Title\" [course] [course title] [term] [when] [instructor]}"
DEST="${DEST%/}"; TITLE="${2:-$(basename "$DEST" .talk)}"
COURSE="${3:-COURSE 0000}"; CTITLE="${4:-Course Title}"; TERM="${5:-Term Year}"; WHEN="${6:-Week N Class I}"; WHO="${7:-Dr. Kevin Moran}"
if [ -e "$DEST/talk.json" ]; then echo "new-lecture: $DEST/talk.json already exists; not overwriting" >&2; exit 1; fi
mkdir -p "$DEST"; cp -R "$HERE/assets/starter/." "$DEST/"
KIT="$(dirname "$DEST")/_kit"
if [ -f "$KIT/theme.css" ]; then
  cp "$KIT/theme.css" "$DEST/theme.css"
  [ -d "$KIT/lib" ] && cp "$KIT"/lib/lec.js "$KIT"/lib/slideno.js "$DEST/lib/" 2>/dev/null || true
  [ -f "$KIT/scenes/layers.html" ] && cp "$KIT/scenes/layers.html" "$DEST/scenes/"
  [ -d "$KIT/assets" ] && cp "$KIT"/assets/* "$DEST/assets/" 2>/dev/null || true
fi
# Fill the placeholders (HTML- and JSON-safe enough for titles: & < " are escaped).
TITLE="$TITLE" COURSE="$COURSE" CTITLE="$CTITLE" TERM="$TERM" WHEN="$WHEN" WHO="$WHO" node - "$DEST" <<'JS'
const fs = require('fs'), path = require('path'); const d = process.argv[2], e = process.env;
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const V = { __TITLE__: e.TITLE, __COURSE_TITLE__: e.CTITLE, __COURSE__: e.COURSE, __TERM__: e.TERM, __WHEN__: e.WHEN, __INSTRUCTOR__: e.WHO };
const fill = (s, enc) => Object.keys(V).reduce((a, k) => a.split(k).join(enc(V[k])), s);
const j = path.join(d, 'talk.json'); fs.writeFileSync(j, fill(fs.readFileSync(j, 'utf8'), (v) => JSON.stringify(v).slice(1, -1)));
const s = path.join(d, 'scenes/intro.html');
// The lecture title becomes one .w span per word so it can arrive word by word.
let t = fs.readFileSync(s, 'utf8').replace('<span class="w">__TITLE__</span>', e.TITLE.split(/\s+/).map((w, i, a) => '<span class="w">' + html(w) + (i < a.length - 1 ? ' ' : '') + '</span>').join(''));
fs.writeFileSync(s, fill(t, html));
JS
[ -f "$DEST/.gitignore" ] || printf 'build/\n.sage/\n' > "$DEST/.gitignore"
[ -f "$DEST/PLAN.md" ] || printf '# %s · storyboard\n\n(parts, holds and sources: see the skill'"'"'s references/authoring.md)\n' "$TITLE" > "$DEST/PLAN.md"
echo "scaffolded $DEST"; ls "$DEST"
