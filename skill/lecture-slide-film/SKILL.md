---
name: lecture-slide-film
description: Build instructional slides for a course Kevin Moran teaches as animation-first lecture "films" in the sage-talk/1 format (gold-header UCF lecture look, parts with dividers, a warm-up question, in-class activities, takeaways, references), one talk folder per class meeting, checked frame by frame and published into the course website. Use this skill whenever Kevin asks for lecture slides, class slides, course slides, a lecture deck, slides for a week or a topic of a course (COP 4331C, CEN 5016, or any other), a whole semester of lectures, an exam-review or wrap-up lecture, or to edit, restructure, re-time, republish or fix an existing lecture talk (an NN-slug.talk folder beside a course kit), even if he only says "slides" in a teaching context. Do not use it for conference or research talks about a paper; those are the academic-talk-film skill.
---

# Lecture slide films

A lecture is the same kind of object as one of Kevin's research talks: a single 1920×1080 film
with checkpoints, written as a sage-talk/1 talk folder, where Space plays to the next hold and
objects arrive, transform and leave. What differs is everything about what goes in it. A research
talk compresses one paper into fifteen minutes for experts. A lecture teaches a room of students
for seventy-five minutes: it has parts, it asks them questions, it stops for an activity, it
shows worked examples in the course's own running codebase, and it ends with what to remember
and what to read. The look is different too: the gold header band and white cards of Kevin's
course decks, not the white keynote stage.

The engine, the talk format, `talkc` and the SAGE Talk app are shared with the
`academic-talk-film` skill, which sits beside this one. Read its
`references/engine-api.md` (the folder layout, `talk.json`, every `B` method, the timing rules)
and `references/gotchas.md` before writing your first beat; this skill does not repeat them.
Ignore that skill's storyboard arc, its type scale and its "no outline slide, no bullet lists"
rules: lectures have their own, below.

## What you deliver

For each class meeting, a talk folder `<lectures-dir>/NN-slug.talk` (`NN` is the class-meeting
number, so decks sort in teaching order), containing `talk.json`, `scenes/`, `beats/`, `lib/`,
`theme.css`, `assets/`, and a short `PLAN.md` storyboard. When the course has a website, also the
published film and its page (see `references/course-site.md`).

A course keeps its shared files in `<lectures-dir>/_kit/`: the theme, the helpers, the header
layer, the logo, and a `COURSE.md` with the facts every lecture relies on. Starting a new course,
copy `assets/kit/` there and write `COURSE.md` first (`references/course-file.md`).

## The process

### 1. Know the course before the lecture

Read `<lectures-dir>/_kit/COURSE.md`. If it does not exist, write it with Kevin before drafting
anything: who the students are and what they already know, how long a class is, the course's
running examples and technology, what the course deliberately does not teach, and where the
schedule and prior materials live. A lecture written without it invents its own examples, and
twenty-six lectures written without it invent twenty-six.

Then read the schedule to see what the lectures on either side cover, so this one neither
repeats the last nor steals from the next, and so its "next class" line is right.

### 2. Gather the material

Sources, in order of preference: Kevin's own earlier decks on the topic (often PDFs from another
course; read the text with `pdftotext -layout` and look at pages with `pdftoppm`), the course's
assignments and labs that the lecture sets up, the textbook or documentation the course cites,
and only then your own knowledge. When a source deck exists, keep its ideas, its real examples
and its citations, and adapt the level; say in your report what you dropped.

Decide the running example. Code and scenarios come from the course's own applications wherever
that is natural, in the course's language, so that lecture, lab and project reinforce each other.

### 3. Storyboard in PLAN.md

Three to five parts, 28 to 36 holds for a 75-minute class (scale with class length; a port of an
existing deck may reach 40). For each hold: its id, the pane title, the hero object, what moves,
and the source of anything factual. The structure every lecture shares is in
`references/authoring.md`; in short: title, lecture overview, warm-up question, the parts (each
opened by a divider), at least one in-class activity, key takeaways, a Questions divider naming
the next class, references.

For one lecture, show Kevin the storyboard before building if he is in the loop. For a batch,
build the first lecture completely, get his reaction to the look and the voice, and only then
draft the rest (`references/batch.md`): a kit-level mistake found after twenty decks is twenty
fixes.

### 4. Scaffold and build

```
bash <skill>/scripts/new-lecture.sh <lectures-dir>/NN-slug.talk "Lecture Title" "COP 4331C" "Course Title" "Spring 2027" "Week 3 Class I" "Dr. Kevin Moran"
```

This copies `assets/starter/` (a small lecture that already validates: title, overview, warm-up,
one part with a divider, an idea pane and an activity, takeaways, questions, references) and
overlays the course kit if `_kit/` exists. Replace its panes with the lecture's own, one chapter
per part. The rules that make it read and move like Kevin's lectures, the kit's classes and
helpers, and the mistakes the tools do not catch are in `references/authoring.md`. The essentials:

- **A hero object, not a list.** A diagram that draws itself, a code pane whose lines arrive and
  light up, a terminal replay, a mock of the app, a timeline, a number that counts. Cards carry a
  short title and one line. If something must be a list, it is rows in a card beside a hero.
- **One idea per click.** If Kevin would say "and then", it is two holds. Objects persist and
  transform; a pane is not faded out to fade in a near copy of itself.
- **Every fact is real and cited.** A number, a study result or a quotation carries its source on
  the pane (a `.cite` line), in the References pane and in a comment beside the motion. If you
  cannot verify it, leave it out and make the point with an example. Invented code, scenarios and
  data are fine and are labelled "illustrative". Students copy what a slide says.
- **Titles say the fact.** Title Case, two to six words, no commas, in the gold header.
- **Everything visible carries `data-a`**, ids are unique across the talk, and any class you add
  is prefixed `x-`, because the engine's stylesheet already owns many short class names.
- **Presenter notes are what Kevin says**, 30 to 70 words in the first person, on every beat.

### 5. Check every hold

```
bash <skill>/../academic-talk-film/scripts/talkc.sh validate <talk> --render   # must end with 0 errors
bash <skill>/scripts/shoot.sh <talk>                                            # every hold -> build/shots/NN.png
```

Read every PNG. Look for text that overflows its card or the stage, overlaps, something left
over from the previous pane, something missing at its hold, body text under 26px, panes that look
empty. Re-shoot the holds you change (`shoot.sh <talk> 7 8 12`). A frame you did not look at is a
frame you did not check; say in your report which ones you looked at.

### 6. Publish to the course website

```
bash <skill>/scripts/publish-lecture.sh <talk> <site>/docs/slides "Lecture N: Lecture Title"
bash <skill>/scripts/shoot-phone.sh <site>/docs/slides/films/NN-slug.html <scratch-dir>
```

The first builds one self-contained HTML film and the page that embeds it; the second
photographs it in narrow windows. Students open lectures on phones, so look at those shots too.
Linking the lecture from the course schedule, the downloadable PDF, and committing are
site-specific: `references/course-site.md`. Do not commit or push unless Kevin asks.

### 7. Report

Hold count; the pane titles in order; every source cited and what for; what was written from
memory and not checked against the source; what was left out and why; anything in the lecture
that assumes course policy or code that does not exist yet. Kevin reads this list to decide what
to verify before he teaches, so do not smooth it over.

## Inside the SAGE Talk app

When the working directory is a lecture open in the app (you have the `talk_*` tools), follow the
"Inside the SAGE Talk app" section of the `academic-talk-film` skill: use `talk_layout`,
`talk_frame` and `talk_insert_beat` instead of `talkc` and a browser, make exact minimal edits to
scenes, and edit runtime-owned text in the motion code.

## Files in this skill

- `references/authoring.md` — lecture structure, how the slides read and move, the kit's classes
  and helpers, mechanics, the checks, and the lessons from the first twenty-six lectures. Read it
  before writing a lecture.
- `references/course-file.md` — what `_kit/COURSE.md` contains, with a template.
- `references/batch.md` — drafting many lectures: the exemplar, the brief for each lecture,
  working in parallel, reviewing, and keeping examples consistent across decks.
- `references/course-site.md` — the published film, the embedding page, the PDF, the schedule
  link, phones and tablets.
- `assets/kit/` — the course kit to copy into a new course's `_kit/`: `theme.css`, `lib/lec.js`
  (helpers and icons), `lib/slideno.js`, `lib/pdf.js` (optional PDF button), `scenes/layers.html`,
  the logo and the font.
- `assets/starter/` — the small working lecture that `new-lecture.sh` copies.
- `scripts/new-lecture.sh`, `shoot.sh`, `publish-lecture.sh`, `shoot-phone.sh`, `pdf.sh`.
- `evals/` — test cases for this skill.
