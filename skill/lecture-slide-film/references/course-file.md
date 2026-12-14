# The course file (`_kit/COURSE.md`)

Every lecture in a course reads this file first. It holds what would otherwise be re-decided,
differently, in each deck: who is in the room, what they know, which applications the examples
come from, and what the course does not teach. Write it with Kevin before the first lecture,
keep it short, and update it when a decision changes (then say which decks the change affects).

It is a briefing for whoever drafts a lecture, including an agent that has seen nothing else, so
write facts and paths, not goals.

```markdown
# <COURSE CODE> · <Course title> · <Term>

## The class
- Instructor(s): <names>. University: <name>.
- Meets: <days and times>, <minutes> minutes. Lab or recitation: <yes/no, how long>.
- Students: <how many, which year, what they have taken, what they have not seen>.
- Lecture numbering: by class meeting; no slides for <midterm, guest speaker, ...>.

## Where things are (paths relative to this file unless absolute)
- Lectures: `../NN-slug.talk`. Kit: this folder.
- Course website and schedule data: <paths>. The schedule is the source of truth for dates.
- Earlier decks to adapt from: <paths to PDFs or talk folders, and which course they are from>.
- The deck that sets the look and voice: <path> (read a few pages before writing).
- Assignments, labs and projects a lecture may refer to: <paths>.

## Facts every lecture may rely on
- Technology: <languages, frameworks, tools, test runner>.
- Running examples: <the course's applications, one line each, and what each is used for>.
- Projects and assignments: <one line each: who, when, what>.
- Policies that show up on slides: <AI tools, collaboration, exam format>.

## What this course does not teach
- <topics deliberately left out, and what is used instead>.

## Conventions settled so far
- <names, routes, file paths and commands that earlier lectures already used, so later ones match>.
- <anything invented and marked illustrative that must be replaced when the real thing exists>.

## Publishing
- Slides directory on the site: <path>. Page template differences, PDF, schedule link: <notes>.
```

Two sections earn their keep more than the others. "What this course does not teach" stops a
lecture from quietly reintroducing something Kevin removed (UML, for instance). "Conventions
settled so far" is what keeps the twelfth lecture's example consistent with the fourth's; add to
it as lectures are drafted.
