# Authoring a lecture

Contents: structure · how the slides read · how they move · sourcing · the kit (classes,
helpers, layout) · mechanics the tools do not catch · checking · lessons from earlier lectures.

The worked examples are the COP 4331C Spring 2027 lectures (twenty-six decks in that course's
`lecture-slides/` folder). When you have access to them, read one deck's `talk.json`, a scene
and its beats file before writing; `04` (a request sequence diagram, code-line focus), `05` (a
loop diagram, a stack trace, a commit row), `06` (test code, a terminal, coverage colours, an
input table), `07` (code swapped in place, a pyramid), `08` (a pull-request mock, diff lines, a
comment thread) and `14` (diagrams that zoom from level to level) are good ones to borrow from.

## Structure

For a 75-minute class, 28 to 36 holds, in this order:

1. **Title.** A split slide: the gold left panel carries the course code and title, the term,
   the university and the instructor; the right side carries "Week W Class I|II:" and the lecture
   title, with a small hero illustration of the topic that draws itself (a commit graph for Git,
   a pyramid for testing, three boxes and two arrows for a web request). The hero is yours to
   design; the rest is the starter's.
2. **Lecture Overview.** Numbered rows (`.ov`), one per part, each with an icon, a title and one
   line.
3. **Warm-Up Question.** One question every student can answer from experience, with three
   tinted answer cards. Kevin asks for a show of hands; the notes say how the split leads into
   the lecture. A port of a deck that opens with a recap may keep the recap instead.
4. **Three to five parts.** Each opens with a PART divider (the header band slides to mid-stage
   with "Part n" and the part's title) and has four to eight panes. A build inside one pane
   counts as one pane however many clicks it takes.
5. **At least one in-class activity** ("Activity: ..."), doable in three to five minutes, with
   the material to work on shown on the slide (a short function, a scenario, a small diagram),
   the time, and whether it is done alone or with a neighbour. If it has an answer, the answer is
   the next hold, not the same one.
6. **Key Takeaways.** Three or four cards.
7. **Questions?** A divider naming the next class, then **References**.

Shorter or special classes (a review, a wrap-up, a guest introduction) keep the overview, the
parts and the close, and drop what does not fit; say so in the report.

Lectures inside a course are numbered by class meeting, so a midterm or a guest speaker leaves a
gap in the numbering and "Lecture 19" always means the nineteenth meeting.

## How the slides read

- **Pane titles** sit in the gold header: Title Case, two to six words, a noun phrase or a claim,
  no commas ("The Agent Loop", "Deciding What to Delegate", "Coverage Is Not Correctness").
  Card titles and hold labels carry no commas either; rewrite with "and", "or", "but", "over".
  Subtitles, captions and body lines may use them.
- **Cards** carry a short title and one line of plain text. No paragraphs.
- **No slide is only a list.** If the content is a list, make it rows in a card beside a diagram,
  a code pane or a number, or a set of cards that arrive one by one.
- **Code** is in the course's language, at most about twelve lines of sixty characters at 24px,
  in a `.win` pane with a title bar that names the file. Never paraphrase code a source deck
  shows; never show code that would not run. Running examples come from the course's own
  applications (see the course file), and stay consistent from lecture to lecture.
- **Names** of tools, people and course applications are bold on first appearance.
- **Presenter notes** are what Kevin will say on that hold: spoken sentences, first person,
  30 to 70 words, with the question he asks the room where there is one. Dividers and the
  references may be shorter.
- When a source deck's exact titles and wording are being ported, keep them, including any
  commas, and say so in the report.

## How they move

- Builds arrive one element per click when Kevin would explain the elements separately. Nothing
  of element k+1 moves before the hold on element k.
- Diagrams draw edge by edge. Numbers count. Bars grow. The card that matches the current step
  lights up while the others dim. Code lines arrive and the line that matters is highlighted.
- Objects persist and transform: the code pane that showed the bug shows the fix; the diagram
  gains a box. Do not fade a whole pane out to bring in a near copy.
- Hold-to-hold motion is two to six seconds. Every beat has an explicit `"hold"` (its motion end
  plus about 0.7 s). A long build that must stay in one click may run a little over; split it if
  there is room in the hold budget.
- Sober subjects get sober motion: no counting numbers or spring effects on a pane about people
  being harmed.

## Sourcing

Students write down what a slide says and repeat it, so the bar is higher than for a talk.

- Every number, study result and quotation is real, with its source in a `.cite` line on the
  pane, an entry in the References pane, and a comment beside the motion that shows it.
- If you cannot verify a figure or a quotation, leave it out and make the point with an example.
  Do not carry over an uncited statistic from an old deck; flag it in the report instead.
- Invented code, file paths, scenarios, issue numbers, tool output and chart data are fine, and
  are labelled "illustrative" on the pane. Tool output should be captured from a real run where
  you can run the tool; otherwise label it abridged or illustrative.
- Credit adapted material where it is used ("Adapted from ..." in a `.cite`), exactly where the
  source deck does when porting.
- Legal, medical or financial statements (licence terms, for example) get a "not legal advice"
  line, and are paraphrased from the primary text.
- In the report, separate what you checked against the source from what you wrote from memory.

## The kit

`_kit/theme.css` is the look; `_kit/lib/lec.js` is the helpers and the icon set. Both are copied
into each lecture. Change the kit first and copy it out; a lecture's own additions go at the
bottom of its `theme.css` with `x-` class names, and are never edited into the kit's part.

**Layout.** Absolute pixels on a 1920×1080 stage. The header band occupies y 0 to 155. Keep
content between y 200 and 1000 and x 90 to 1830. The slide number box is at the bottom left
(76×64). The cite line sits at the bottom right.

**Classes** (see `theme.css` for the full set):

| Class | What it is |
|---|---|
| `lt`, `lt div`, `part` | pane title in the header; divider title and its "Part n" label |
| `crd` with `ty tg tr tb gold`, `cen` | card; yellow, green, red, blue tints and gold; centred content |
| `ct`, `cs`, `lb`, `rows` | card title, card line, small caps label, bulleted rows inside a card |
| `ic` with `gold white small`, `data-ic="name"` | icon disc; names are the keys of `IC` in `lec.js` |
| `ov` with `num` | lecture overview row |
| `q` | the centred warm-up question (wrap the second line's emphasis in `<em>`) |
| `bign` | big number (see the digit 1 note below) |
| `pill` with `gold dark`, `op`, `chk` | pills, the `+` `=` `→` operators between cards, check rows |
| `hbar`, `sg`, `dots` with `data-dots` `data-on` | bars, bar segments, dot grids generated at load |
| `win` with `bar3`, `tl`, `dim gd gr` | editor or terminal window, its title bar, lines, tints |
| `phone`, `flix` | phone mock and the dark app mock |
| `box` with `gold dash`, `wr`, `tick`, `blok` | diagram boxes, the full-stage SVG for wires, axis ticks, timeline blocks |
| `refs`, `cite` | the references list; the source line on a pane |

**Helpers** (`const L = B.lib.lec;`):

| Call | What it does |
|---|---|
| `L.leave(B, '#pane')` | fade every animated element in a pane (opacity only, so bars keep their widths) |
| `L.head(B, '#title', t)` | the pane title arrives in the header |
| `L.cards(B, sel, t, stagger)` | cards rise in one after another |
| `L.pop(B, sel, t, stagger)` | icons, chips, dots and marks pop |
| `L.divide(B)` / `L.undivide(B, 0.1)` | the header band slides to mid-stage for a PART divider, and back |
| `L.grow(B, sel, t, px, dur)` | a bar grows to its width |

A pane is a wrapper `<div id="a-pane">` with no `data-a`; its animated descendants have it. The
beat that replaces a pane starts with `L.leave(B, '#a-pane')`. Prefix ids by chapter.

## Mechanics the tools do not catch

- **Everything visible carries `data-a`.** All scenes are stacked on one stage, so a static
  element shows on every slide.
- **Do not invent unprefixed class names.** The engine's stylesheet defines `card`, `bar`, `seg`,
  `big`, `nav`, `src`, `gl`, `k`, `n`, `dk`, `rl` and many more, and silently restyles yours.
  Use the kit's classes or an `x-` prefix.
- `B.in` and `B.out` animate `transform`, so an element they touch cannot carry a CSS transform
  of its own; grow bars by width (`L.grow`), not scale.
- SVG lines live in `<svg class="wr" id="..." data-a>` with paths in stage coordinates:
  `B.show('#svg', t)` then `B.draw('#path', t, dur, 0, 1)`. A path that must stay undrawn until a
  later beat gets `B.draw('#path', 0, 0.01, 0, 0)` in the beat that shows the svg, registered
  before any real draw of it. `B.draw` cannot draw dashed lines; fade those in.
- A `B.set` step applies from its time inclusive, so a step at t = 0 of a beat already shows at
  the previous hold. Put discrete changes at t = 0.05 or later.
- Text that `B.count`, `B.type` or `B.set({ text })` rewrites is owned by the motion code.
- Beat files are classic scripts sharing one global scope: the same top-level `const` in two
  beat files stops the later one from running. Suffix top-level helper names per chapter.
- The stylesheet sets `box-sizing: border-box` everywhere: a padded element's `width` is its
  total width.
- A `<p>` inside a `.crd` keeps its default margins; give `.bign` and `.lb` paragraphs
  `margin:0` or an explicit margin, or they push content off the card.
- `.bign` uses the thin Gill Sans face, whose digit 1 is a bare vertical bar ("12" reads as
  "|2"). For a big number containing a 1, set `font-family: var(--text)` inline. The same face
  makes "Week 11" on a title slide read oddly; that is the house font, leave it.
- `.crd.cen` centres its content vertically; in a row of cards with different text lengths add
  `justify-content:flex-start` inline so titles line up, and `flex:none` on an `.ic` whose title
  may wrap, or the disc is squashed.
- `.ov` rows are 150px tall; five rows need a 158px pitch from top 200, or an inline height.
- Absolutely placed code rows show hairline seams between highlighted neighbours at a 38.4px
  pitch; use 38px.
- Never re-indent scene HTML after writing it. Generating repetitive scene HTML with a small
  script is fine; the files in `scenes/` are what counts, and `PLAN.md` should say so.

## Checking

```
bash <skill>/../academic-talk-film/scripts/talkc.sh validate <talk> --render
bash <skill>/scripts/shoot.sh <talk>            # every hold -> <talk>/build/shots/NN.png (960×540)
bash <skill>/scripts/shoot.sh <talk> 7 8 12     # only those holds
```

`validate --render` needs the Playwright browser the SAGE repository's tests use; without it,
run `validate` without `--render` and rely on the shots for ghosts. Read every PNG and fix:
overflow, overlap, leftovers from the previous pane, things missing at their hold, body text
under 26px (code and cite lines are smaller by design), panes that look empty. Build states are
allowed to look sparse on their first click. Check arithmetic on any worked example yourself
(a complexity count, a number of bisect steps, a coverage percentage).
