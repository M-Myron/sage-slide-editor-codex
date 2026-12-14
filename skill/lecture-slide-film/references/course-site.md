# Publishing a lecture to the course website

## The published film

```
bash <skill>/scripts/publish-lecture.sh <lectures-dir>/NN-slug.talk <site>/docs/slides "Lecture N: Lecture Title"
```

This validates the talk, runs `talkc publish` (one self-contained HTML file: fonts and images
inlined, presenter notes removed, the title autoplaying to the first hold), copies it to
`<slides-dir>/films/NN-slug.html`, and writes `<slides-dir>/NN-slug.md`, the page that embeds it
in a 16:9 frame with an "Open full screen" button. The page is only written if it does not
exist, so edits to it survive republishing. The markup is for MkDocs Material and expects a
`.slide-frame` rule in the site's stylesheet:

```css
.slide-frame { position: relative; width: 100%; padding-bottom: 56.25%; height: 0; border-radius: 10px; overflow: hidden; background: #000; touch-action: manipulation; }
.slide-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
```

Republish whenever the talk changes. A lecture has no private chapters, backups or end card, so
the talk's `talk.json` needs no `"public"` block.

## Phones and tablets

Students open lectures on phones. `talkc publish` handles this: the film refits when the visible
area changes (rotation, toolbars, an embedded frame resizing), measures whether text inside the
stage scaled with the slide and corrects it, sizes the start hint to the window, turns the hint
into touch wording on touch screens, takes swipes (left for the next stop, right to go back),
and stops a quick second tap from zooming the page. Do not add your own viewport or
text-size-adjust workarounds to a lecture's theme.

After publishing, look at the film in narrow windows:

```
bash <skill>/scripts/shoot-phone.sh <slides-dir>/films/NN-slug.html <scratch-dir>
```

It writes three shots: upright, sideways, and the small frame an embedded film gets on a phone.
The slide must fit and the hint must stay inside the window. This is a narrow-window check on a
desktop browser, not a device test: text inflation and double-tap zoom only show on a real phone
or tablet, so if Kevin reports a problem on a device, ask which device and browser, whether it
was embedded or full screen, and what he saw.

On the course page itself, keyboard instructions under the frame make no sense on a touch
screen; a site rule under `@media (pointer: coarse)` can replace them.

## The downloadable PDF (optional)

```
bash <skill>/scripts/pdf.sh <lectures-dir>/NN-slug.talk <site>/docs/slides/pdfs
```

One page per hold, each slide in its finished state. It needs Google Chrome and Pillow
(`python3 -m pip install pillow`). `assets/kit/lib/pdf.js` adds a "Download PDF" button to a
published film served from `.../films/<slug>.html` that points at `../pdfs/<slug>.pdf`; list it
in the talk's `"lib"` only when the site has those PDFs.

## Linking the lecture from the schedule, and committing

This part belongs to the course, not the skill: where the schedule lives, how a day gets its
"Slides" link, whether there is a lecture index. Read the course file's Publishing section and
the site's own tools. Whatever the mechanism, do it once per lecture after the film is published
and reviewed, and keep one commit per lecture so a deck can be reverted on its own.

Do not commit, push or deploy unless Kevin has asked for it in this session.
