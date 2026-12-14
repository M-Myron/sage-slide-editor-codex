// The lecture-slide-film skill against the compiler: the starter that scripts/new-lecture.sh
// scaffolds must validate (with the browser checks), build and publish, with the placeholders
// filled safely, and the course kit it ships must match what the starter uses.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { loadTalk } from '../src/load.ts';
import { publishTalk } from '../src/publish.ts';
import { recordTalk } from '../src/record.ts';
import { validateTalk } from '../src/validate.ts';
import { validateRendered } from '../src/talk-render.ts';
import { REPO } from './helpers.ts';

const SKILL = path.join(REPO, 'skill/lecture-slide-film');
const tmps: string[] = [];
afterAll(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });
const tmp = (p: string) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), p)); tmps.push(d); return d; };

describe('lecture starter (scripts/new-lecture.sh)', () => {
  const dest = path.join(tmp('lecture-starter-'), '03-sorting-and-searching.talk');
  const title = 'Sorting & "Searching" <Fast>';
  execFileSync('bash', [path.join(SKILL, 'scripts/new-lecture.sh'), dest, title, 'COP 3502C', 'Computer Science I', 'Fall 2027', 'Week 2 Class I', 'Dr. Kevin Moran'], { stdio: 'pipe' });

  it('scaffolds a talk folder with the placeholders filled and escaped', () => {
    for (const f of ['talk.json', 'theme.css', 'scenes/layers.html', 'scenes/intro.html', 'scenes/a.html', 'scenes/z.html', 'beats/intro.js', 'beats/a.js', 'beats/z.js', 'lib/lec.js', 'lib/slideno.js', 'assets/ucf-logo.png', 'PLAN.md']) {
      expect(fs.existsSync(path.join(dest, f)), f).toBe(true);
    }
    const spine = JSON.parse(fs.readFileSync(path.join(dest, 'talk.json'), 'utf8'));
    expect(spine.title).toBe(title);
    expect(spine.venue).toBe('COP 3502C · Fall 2027 · Week 2 Class I');
    const intro = fs.readFileSync(path.join(dest, 'scenes/intro.html'), 'utf8');
    expect(intro).toContain('<span class="w">Sorting </span><span class="w">&amp; </span><span class="w">"Searching" </span><span class="w">&lt;Fast></span>');
    expect(intro).toContain('COP 3502C:<br>Computer Science I');
    expect(intro + fs.readFileSync(path.join(dest, 'talk.json'), 'utf8')).not.toMatch(/__[A-Z_]+__/);
  });

  it('has the lecture structure: overview, warm-up, a part with a divider and an activity, takeaways, questions, references', () => {
    const { layout } = recordTalk(loadTalk(dest));
    expect(layout.beats.map((b) => b.id)).toEqual(['intro.title', 'intro.overview', 'intro.warmup', 'a.divider', 'a.idea', 'a.activity', 'z.takeaways', 'z.questions', 'z.references']);
  });

  it('validates with no diagnostics, including the browser checks', async () => {
    const talk = loadTalk(dest);
    expect(validateTalk(talk)).toEqual([]);
    expect(await validateRendered(talk)).toEqual([]);
  }, 60_000);

  it('publishes to one self-contained file', () => {
    const r = publishTalk(dest, { slug: '03-sorting-and-searching', outDir: tmp('lecture-public-') });
    expect(r.ok).toBe(true);
    expect(r.holds).toBe(9);
    expect(fs.readFileSync(r.outFile!, 'utf8')).not.toMatch(/<script src=|assets\//);
  });

  it('refuses to overwrite an existing lecture', () => {
    expect(() => execFileSync('bash', [path.join(SKILL, 'scripts/new-lecture.sh'), dest, 'x'], { stdio: 'pipe' })).toThrow();
  });
});

describe('lecture kit', () => {
  it('the starter carries the same theme, helpers and layers as assets/kit', () => {
    for (const f of ['theme.css', 'lib/lec.js', 'lib/slideno.js', 'scenes/layers.html']) {
      expect(fs.readFileSync(path.join(SKILL, 'assets/starter', f), 'utf8'), f).toBe(fs.readFileSync(path.join(SKILL, 'assets/kit', f), 'utf8'));
    }
  });
  it('a course kit beside the lecture overrides the starter\'s theme', () => {
    const dir = tmp('lecture-kit-');
    fs.mkdirSync(path.join(dir, '_kit'));
    fs.writeFileSync(path.join(dir, '_kit/theme.css'), fs.readFileSync(path.join(SKILL, 'assets/kit/theme.css'), 'utf8') + '\n/* course */\n');
    execFileSync('bash', [path.join(SKILL, 'scripts/new-lecture.sh'), path.join(dir, '01-intro.talk'), 'Intro'], { stdio: 'pipe' });
    expect(fs.readFileSync(path.join(dir, '01-intro.talk/theme.css'), 'utf8')).toMatch(/\/\* course \*\/\n$/);
  });
});
