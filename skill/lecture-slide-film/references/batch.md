# Drafting many lectures

A semester is twenty-five or so decks. Drafting them one after another in a single session does
not fit; drafting them in parallel works, provided the things that must be the same in every deck
are fixed before the fan-out. This is how the COP 4331C lectures were made, and what it cost
when a step was skipped.

## 1. Agree the list before any slide

Lecture topics, their order and the date of each come from the course plan and the schedule.
Settle them with Kevin first; a lecture inserted later renumbers every deck after it.

## 2. Build one lecture completely, yourself

Usually the course introduction. Build it against the kit, validate it, shoot every hold and look
at every frame, publish it, and embed it in the site. Its purpose is to prove the kit: the
header, the dividers, the cards, the helpers, the scripts. Problems found here (a class name the
engine already owns, a helper that fights a transform) are fixed once in the kit instead of once
per deck. Show Kevin this deck before going further: the look and the voice are his call, and a
kit change after the fan-out has to be copied into every deck.

## 3. Write the course file and check the authoring guide against the exemplar

`_kit/COURSE.md` (see `course-file.md`) plus `authoring.md` are everything a drafter needs that
is not specific to its lecture. If the exemplar taught you something the guide does not say, add
it to the course kit's notes before delegating.

## 4. Brief each lecture

One brief per lecture, short, containing only what differs:

- the folder name, title, "Week W Class N" line, publish title, and the next class;
- the source deck to adapt, if any, by path, and what to keep or leave to a neighbouring lecture;
- what the students are doing that week (which assignment, lab or project step this sets up);
- four to six suggested parts, as a starting point the drafter may change;
- anything it must not do (solve the assignment, repeat the previous lecture, teach what the
  next one covers);
- the sources it may cite, and the instruction to leave out what it cannot verify.

For a port of an existing deck, say so plainly: reproduce the content, order, titles, wording
and citations; rebuild embedded animations from frames of the original videos; adapt only the
title slide, dates and course-specific examples; report anything merged or dropped.

## 5. Draft in parallel, in batches

One drafter per lecture, each told to read the course file and the authoring guide first and to
touch only its own talk folder and its own published files. Run the first batch (five to eight
lectures), review it, fold what you learn into the guide, then run the rest. Later batches can be
told which finished decks to borrow patterns from and which example names are now settled.

Each drafter reports: hold count, pane titles, sources and what each was used for, what came
from memory, what was dropped, what assumes course policy or code that does not exist, and
anything in the kit that got in its way.

## 6. Review every lecture before it is released

For each one: confirm it validates, look at a handful of frames yourself (the title, the densest
diagram, a code pane, the activity), re-shoot anything the drafter says it did not re-check, and
read its report for claims that need Kevin. Then publish and link it. Do not release on the
drafter's word alone, and tell Kevin how many frames you looked at, not that the deck "was
checked".

## 7. Keep a running list for Kevin

Across a batch, the same kinds of item recur. Collect them per lecture as they arrive, because
they are what he acts on:

- facts written from memory (citations, quotations, figures, dates);
- examples that are invented and must be replaced when the real code exists;
- course policy a slide assumes (a grading rule, an escalation path, a file name);
- places where a lecture and a lab or assignment disagree;
- material from his source deck that was dropped, and why.

## What went wrong when steps were skipped

- A class-name clash with the engine's stylesheet broke one slide in the exemplar; had it been
  found after the fan-out it would have been in every deck.
- Lectures drafted before their neighbours existed guessed at what those would cover; the
  wrap-up lecture's recap had to be rechecked afterwards. Draft recap-style lectures last.
- Every deck invented its own file paths and issue numbers for the course's example application.
  They agreed in shape because the brief named the application's features, but they still need
  one pass against the real code. Put settled names in the course file as they appear.
- A lab was written to trace "the project application" before it existed; the lecture that
  promised it had to be reconciled with what the lab actually used.
