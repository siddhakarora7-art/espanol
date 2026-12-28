import type { Page } from '@playwright/test';
import { exercisesOf } from '../../src/content/exercises.ts';
import type { Attempt } from '../../src/engine/skills.ts';
import type { ReviewCard } from '../../src/engine/memory.ts';
import { summarise } from '../../src/engine/summary.ts';
import { answer, finishReview, lessonOf, next, stepsFor, takeLesson } from './driver.ts';
import { axeProblems, enter, expect, overflow, saved, seed, test, visit } from './helpers.ts';
import { history } from './history.ts';

const h1 = { level: 1 } as const;
const title = (page: Page) => page.getByRole('heading', h1);
const onlyChrome = (name: string) => test.skip(name !== 'mac-chrome', 'One browser is enough: this checks the content, not the browser.');

test('a whole day, with mistakes, is saved and counted', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page);
  await page.getByRole('link', { name: 'Start Day 1' }).click();
  await expect(title(page)).toHaveText('Hola');
  const miss = new Set(['v2', 'g3', 'q1']);
  await takeLesson(page, 1, { miss });
  await expect(title(page)).toHaveText('Day 1 is done');
  const lesson = await lessonOf(1);
  const total = exercisesOf(lesson).length;
  const attempts = await saved<Attempt>(page, 'attempts');
  expect(attempts.filter((a) => a.sitting === 'lesson')).toHaveLength(total);
  expect(attempts.filter((a) => a.sitting === 'lesson' && a.result === 'wrong').map((a) => a.key).sort()).toEqual(['g3', 'q1', 'v2']);
  expect(attempts.filter((a) => a.sitting === 'again' && a.result === 'right')).toHaveLength(3);
  const cards = await saved<ReviewCard>(page, 'cards');
  expect(cards.filter((c) => c.kind === 'word' && c.reps === 1)).toHaveLength(lesson.vocabulary.items.length);
  expect(cards.filter((c) => c.kind === 'concept').length).toBeGreaterThan(0);

  await page.getByRole('link', { name: 'See Day 2' }).click();
  await expect(title(page)).toHaveText('Me llamo…');
  await page.getByRole('link', { name: 'Progress' }).click();
  await page.reload();
  await expect(page.getByText('Day 2 of 120 is next. 1 day is done.')).toBeVisible();
  await expect(page.getByText(`0 learned of the ${lesson.vocabulary.items.length} you’ve met.`)).toBeVisible();
  await page.getByRole('link', { name: 'Practise' }).click();
  await expect(page.getByText('Nothing is due right now.')).toBeVisible();
  await visit(page, '/day/1');
  await expect(page.getByText('Lesson, done.')).toBeVisible();
  await page.getByRole('link', { name: 'See what you showed' }).click();
  await expect(title(page)).toHaveText('Day 1 is done');
});

test('a refresh or a visit elsewhere resumes at the same place', async ({ page }) => {
  await enter(page, { route: '/day/2/lesson' });
  await takeLesson(page, 2, { until: 'g2' });
  const lesson = await lessonOf(2);
  const [, g2, g3] = lesson.grammar.practice;
  await expect(page.getByText(/^Exercise 2 of/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^Exercise 2 of/)).toBeVisible();
  await answer(page, g2!);
  await expect.poll(async () => (await saved<Attempt>(page, 'attempts')).some((a) => a.key === 'g2')).toBe(true);
  // Answered, but Next not pressed: it must not ask again.
  await page.reload();
  await expect(page.getByText(/^Exercise 3 of/)).toBeVisible();
  await page.getByRole('link', { name: 'Leave' }).click();
  await page.getByRole('link', { name: 'Continue the lesson' }).click();
  await expect(page.getByText(/^Exercise 3 of/)).toBeVisible();
  await answer(page, g3!);
  await expect.poll(async () => (await saved<Attempt>(page, 'attempts')).some((a) => a.key === 'g3')).toBe(true);
  expect((await saved<Attempt>(page, 'attempts')).filter((a) => a.key === 'g2')).toHaveLength(1);
  await visit(page, '/');
  await page.getByRole('link', { name: 'Continue Day 2' }).click();
  await expect(page.getByText(/^Exercise 4 of/)).toBeVisible();
});

test('writing, notes, ticks and saved words are kept', async ({ page }) => {
  await enter(page, { route: '/day/1/lesson' });
  await next(page);
  await page.getByRole('button', { name: 'Save hola' }).click();
  await visit(page, '/day/1/lesson?at=writing');
  await takeLesson(page, 1, { from: (await lessonOf(1)).writing.practice[0]!.id, until: 'write' });
  const text = page.getByRole('textbox', { name: 'Your text' });
  await text.fill('¡Hola, Rosa! Buenos días.');
  await expect(page.getByText(/^4 of at least/)).toBeVisible();
  await page.getByRole('checkbox').first().check();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(text).toHaveValue('¡Hola, Rosa! Buenos días.');
  await expect(page.getByRole('checkbox').first()).toBeChecked();
  // Leaving at once must not lose the last words.
  await text.fill('¡Hola, Rosa! Un café, por favor.');
  await page.getByRole('link', { name: 'Leave' }).click();
  await page.getByRole('textbox', { name: 'Your notes' }).fill('La h no suena.');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue('La h no suena.');
  expect(await saved(page, 'writings')).toMatchObject([{ day: 1, text: '¡Hola, Rosa! Un café, por favor.', ticked: [0] }]);
  await visit(page, '/practice/words');
  await page.getByRole('radio', { name: 'Saved' }).check();
  await expect(page.getByText('1 word', { exact: true })).toBeVisible();
});

test('a checkpoint keeps its answers to itself, then explains, and can be taken again', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page, { done: 4, route: '/day/5/lesson?at=quiz' });
  const { quiz } = await lessonOf(5);
  const from = quiz[0]!.id;
  await takeLesson(page, 5, { from, until: 'results', miss: new Set([from, quiz[3]!.id]), onStep: async () => { await expect(page.getByText(/Not quite|^Right$/)).toHaveCount(0); } });
  await expect(title(page)).toHaveText('Your results');
  await expect(page.getByText(/^You answered:/)).toHaveCount(2);
  await expect(page.getByText(quiz[0]!.why)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^You answered:/)).toHaveCount(2);
  expect(await saved(page, 'assessments')).toHaveLength(1);
  await page.getByRole('button', { name: 'Take it again' }).click();
  await expect(page.getByText(`Question 1 of ${quiz.length}. Answers are shown at the end.`)).toBeVisible();
  await takeLesson(page, 5, { from, until: 'results' });
  await expect(page.getByText(/^You answered:/)).toHaveCount(0);
  await expect.poll(async () => (await saved(page, 'assessments')).length).toBe(2);
  await next(page);
  await next(page);
  await expect(title(page)).toHaveText('Day 5 so far');
  await page.getByRole('button', { name: 'Mark the day as done' }).click();
  await expect(title(page)).toHaveText('Day 5 is done');
});

test('passing a phase final early lets you skip ahead, honestly', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page, { done: 2, route: '/day/20/lesson?at=quiz' });
  const { quiz } = await lessonOf(20);
  await takeLesson(page, 20, { from: quiz[0]!.id, until: 'results' });
  await expect(page.getByText('Passed: phase final, Day 20.')).toBeVisible();
  await page.getByRole('button', { name: 'Skip the earlier days' }).click();
  await expect(page.getByText(/^Day 21 is next/)).toBeVisible();
  await next(page);
  await next(page);
  await page.getByRole('button', { name: 'Mark the day as done' }).click();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByRole('link', { name: 'Open Day 21' })).toBeVisible();
  await visit(page, '/progress');
  await expect(page.getByText('3 days are done.')).toBeVisible();
});

test('review brings back what is due, and words change once they are known', async ({ page }) => {
  await enter(page);
  const now = Date.now(), DAY = 86_400_000;
  const past = history(4, now - 20 * DAY);
  await seed(page, past);
  await visit(page, '/practice');
  await page.getByRole('link', { name: 'Start a review' }).click();
  await expect(page.getByText('Review, 1 of 20')).toBeVisible();
  await page.getByRole('button', { name: 'Show the meaning' }).or(page.getByRole('button', { name: 'I don’t know' })).waitFor();
  const before = await saved<ReviewCard>(page, 'cards');
  for (let i = 0; i < 40 && !(await page.getByRole('heading', { name: / of 20 remembered/ }).isVisible()); i++) {
    const show = page.getByRole('button', { name: 'Show the meaning' });
    if (await show.isVisible()) { await show.click(); await page.getByRole('button', { name: /^(Knew it|Next)$/ }).click(); }
    else { await page.getByRole('button', { name: 'I don’t know' }).click(); await next(page); }
  }
  await expect(page.getByRole('heading', { name: / of 20 remembered/ })).toBeVisible();
  await expect.poll(async () => (await saved<ReviewCard>(page, 'cards')).filter((c) => (c.lastReview ?? 0) >= now).length).toBe(20);
  expect((await saved<ReviewCard>(page, 'cards')).filter((c) => c.mode === 'produce').length).toBeGreaterThan(before.filter((c) => c.mode === 'produce').length);
  await page.getByRole('button', { name: 'Review more' }).click();
  await expect(page.getByText(/^Review, 1 of/)).toBeVisible();
});

test('words you know come back in English, to be written in Spanish', async ({ page }) => {
  await enter(page, { done: 1 });
  const now = Date.now();
  await seed(page, { cards: [{ id: 'word:gracias:produce', kind: 'word', ref: 'gracias', mode: 'produce', addedAt: now - 9e8, due: now - 1e8, stability: 0, difficulty: 0, scheduledDays: 0, reps: 0, lapses: 0, state: 0, learningSteps: 0, goodDays: 0, longestGap: 0 }] });
  await visit(page, '/review');
  await expect(title(page)).toHaveText('Write this in Spanish');
  await page.getByRole('textbox').fill('gracias');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Right', { exact: true })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('1 of 1 remembered');
  expect((await saved<Attempt>(page, 'attempts')).at(-1)).toMatchObject({ sitting: 'review', produce: true, result: 'right' });
});

test('weak topics can be practised on their own', async ({ page }) => {
  await enter(page);
  await seed(page, history(15, Date.now()));
  await visit(page, '/practice');
  const topic = page.getByRole('region', { name: 'Weak spots' }).getByRole('link').first();
  const name = (await topic.textContent())!.replace(/missed.*/, '');
  await topic.click();
  await expect(page.getByText(`${name}, 1 of `)).toBeVisible();
  await finishReview(page);
});

test('the dashboard shows exactly what the saved records say', async ({ page }) => {
  await enter(page);
  const past = history(17, Date.now());
  await seed(page, past);
  await visit(page, '/progress');
  const s = summarise({ progress: past.lessonProgress, attempts: past.attempts, cards: past.cards, time: past.studyTime, assessments: past.assessments, spoken: [], writings: [] }, Date.now());
  await expect(page.getByText(`${s.words.learned} learned of the ${s.words.met} you’ve met. ${s.words.retained} retained.`)).toBeVisible();
  const skills = page.getByRole('region', { name: 'Skills' });
  for (const k of s.skills) await expect(skills.getByText(`${k.right} of ${k.of} right`).first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Assessments' }).getByRole('listitem')).toHaveCount(3);
  await expect(page.getByRole('region', { name: 'Grammar and usage' }).getByRole('row')).toHaveCount(s.concepts.length + 1);
  // The chart can be read with the pointer, the keyboard and as a table.
  const chart = page.getByRole('group', { name: /^Words met and learned\. / });
  await chart.scrollIntoViewIfNeeded();
  await chart.hover({ position: { x: 3, y: 60 } });
  await expect(chart.getByRole('status')).toContainText(`${s.growth[0]!.met} Met`);
  await chart.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(chart.getByRole('status')).toContainText(`${s.growth[1]!.met} Met`);
  await page.keyboard.press('End');
  await expect(chart.getByRole('status')).toContainText(`${s.growth.at(-1)!.met} Met`);
  // The readout stays when the page scrolls the chart away from a resting mouse.
  await page.evaluate(() => scrollBy({ top: 250, behavior: 'instant' }));
  await page.waitForTimeout(200);
  await expect(chart.getByRole('status')).toContainText(`${s.growth.at(-1)!.met} Met`);
  await page.getByText('Show as a table').first().click();
  await expect(page.getByRole('group', { name: 'Words met and learned, as a table' }).getByRole('row')).toHaveCount(s.growth.length + 1);
});

test('study time counts only while you are there', async ({ page }) => {
  await page.clock.install();
  await enter(page, { route: '/day/1/lesson' });
  await page.clock.runFor(61_000);
  const seconds = async () => (await saved<{ seconds: number }>(page, 'studyTime'))[0]?.seconds ?? 0;
  await expect.poll(seconds).toBeGreaterThanOrEqual(50);
  // Left alone, it stops after two minutes.
  await page.clock.runFor(600_000);
  await page.waitForTimeout(300);
  expect(await seconds()).toBeLessThanOrEqual(130);
});

test('your voice is recorded, compared, rated and deleted', async ({ page }, { project }) => {
  test.skip(project.name !== 'mac-chrome', 'Only this browser can use a simulated microphone.');
  await enter(page, { route: '/day/1/lesson?at=speaking' });
  await next(page);
  await page.getByRole('button', { name: 'Record yourself' }).click();
  await expect(page.getByText('Recording. Speak now.')).toBeVisible();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Stop recording' }).click();
  await expect(page.getByText(/^You, \d/)).toBeVisible();
  await page.getByRole('radio', { name: 'Close' }).check();
  await page.getByRole('radio', { name: 'Clear' }).check();
  await expect.poll(() => saved(page, 'spoken')).toMatchObject([{ day: 1, key: 'drill-0', rating: 'clear' }]);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Record again' })).toBeVisible();
  await page.getByRole('button', { name: 'Play your recording' }).click();
  await expect(page.getByText('Playing you')).toBeVisible();
  // Leaving in the middle of a recording must let go of the microphone.
  await page.getByRole('button', { name: 'Record again' }).click();
  await expect(page.getByText('Recording. Speak now.')).toBeVisible();
  await visit(page, '/practice/speaking');
  await expect(page.getByText(/1 recording takes up/)).toBeVisible();
  await page.getByRole('button', { name: 'Delete all recordings' }).click();
  await page.getByRole('button', { name: 'Delete all', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your recordings' })).toBeHidden();
});

test('without a microphone, speaking practice explains and carries on', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: () => Promise.reject(new DOMException('no', 'NotAllowedError')) } });
  });
  await enter(page, { route: '/day/1/lesson?at=speaking' });
  await next(page);
  await page.getByRole('button', { name: 'Record yourself' }).click();
  await expect(page.getByRole('alert')).toContainText('The microphone is blocked for this site.');
  await next(page);
  await expect(page.getByText('Say it aloud, 2 of')).toBeVisible();
});

test('conversations play in order, and you can take a part', async ({ page, browserName }) => {
  test.skip(browserName === 'chromium', 'The test build of Chromium has no AAC decoder. Chrome itself does.');
  await enter(page, { route: '/day/1/lesson?at=listening' });
  const { lines, cast } = (await lessonOf(1)).listening;
  await page.getByRole('button', { name: 'Play all of it' }).click();
  await expect(page.getByText(`${lines[0]!.who} is speaking`)).toBeVisible();
  await expect(page.getByText(`${lines[1]!.who} is speaking`)).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText(/^\d+ lines, /)).toBeVisible();
  await visit(page, '/practice/speaking');
  const me = Object.keys(cast).find((who) => who === lines[1]!.who)!;
  await page.getByRole('radio', { name: me, exact: true }).check();
  await page.getByRole('button', { name: 'Start the conversation' }).click();
  await expect(page.getByText(`${lines[0]!.who} says, line 1`)).toBeVisible();
  await expect(page.getByText('You say, line 2')).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: 'I’ve said it' }).click();
  await expect(page.getByText('line 3 of')).toBeVisible();
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
});

test('tapping a word explains it', async ({ page }) => {
  await enter(page, { route: '/day/12/lesson?at=reading' });
  const words = page.locator('[data-tap]').first().getByRole('button');
  await words.filter({ hasText: /^calle$/ }).click();
  await expect(page.getByText(/street/)).toBeVisible();
  await words.filter({ hasText: /^ventanas$/ }).click();
  await expect(page.getByText(/window/)).toContainText('from la ventana');
  await page.getByRole('button', { name: 'Show the English' }).click();
  await expect(page.getByText(/The windows are big|windows/).first()).toBeVisible();
});

test('tiles can be dragged into order', async ({ page }) => {
  await enter(page, { route: '/day/2/lesson?at=grammar' });
  // Everything an exercise needs must arrive with the lesson. Code fetched later would leave a slow connection with tiles that don't drag.
  const late: string[] = [];
  page.on('request', (r) => { if (r.url().endsWith('.js')) late.push(r.url().split('/').at(-1)!); });
  const steps = await stepsFor(2);
  const target = steps.find((s) => s.kind === 'exercise' && s.exercise.type === 'order')!;
  await takeLesson(page, 2, { from: 'explain', until: target.id });
  const line = page.getByRole('group', { name: 'Your sentence' });
  const drag = async (name: RegExp, x: number) => {
    // The other tiles close up when one leaves. Wait for that, as a hand would.
    const where = () => page.getByRole('button', { name }).first().boundingBox();
    let was = '';
    await expect.poll(async () => { const before = was; was = JSON.stringify(await where()); return before === was; }, { intervals: [80] }).toBe(true);
    const tile = (await where())!, box = (await line.boundingBox())!;
    await page.mouse.move(tile.x + tile.width / 2, tile.y + tile.height / 2);
    await page.mouse.down();
    await page.mouse.move(tile.x + tile.width / 2 + 12, tile.y + tile.height / 2 - 12, { steps: 3 });
    await page.mouse.move(box.x + x, box.y + 30, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(350);
  };
  const order = () => line.getByRole('button').allTextContents();
  await drag(/^se, add/, 60);
  expect(await order()).toEqual(['se']);
  await drag(/^llama, add/, 280);
  expect(await order()).toEqual(['se', 'llama']);
  await drag(/^cómo, add/, 2);
  expect(await order()).toEqual(['cómo', 'se', 'llama']);
  await line.getByRole('button', { name: 'se, take out' }).click();
  await expect.poll(order).toEqual(['cómo', 'llama']);
  expect(late).toEqual([]);
});

test('answers can be given from the keyboard', async ({ page }) => {
  await enter(page, { route: '/day/2/lesson?at=reading' });
  await next(page);
  const { questions } = (await lessonOf(2)).reading;
  await expect(page.getByText(/^Exercise 1 of/)).toBeVisible();
  const first = questions[0]!;
  await page.keyboard.press(String(first.type === 'choice' ? first.answer + 1 : 1));
  await expect(page.getByText('Right', { exact: true })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/^Exercise 2 of/)).toBeVisible();
});

test('missing accents count, meaning can be overruled, and mistakes in the course can be reported', async ({ page }) => {
  await enter(page, { route: '/day/2/lesson' });
  const steps = await stepsFor(2);
  const translate = steps.find((s) => s.kind === 'exercise' && s.exercise.type === 'translate' && s.exercise.to === 'es' && /[áéíóú]/.test(s.exercise.accepted[0]!))!;
  if (translate.kind !== 'exercise' || translate.exercise.type !== 'translate') throw new Error('Day 2 has no such exercise');
  await takeLesson(page, 2, { until: translate.id });
  const box = page.getByRole('main').getByRole('textbox');
  await box.fill(translate.exercise.accepted[0]!.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Nearly', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'This looks wrong' }).click();
  await expect(page.getByText(/^Noted/)).toBeVisible();
  await page.reload();
  await visit(page, `/day/2/lesson?at=${translate.section}`);
  await takeLesson(page, 2, { from: steps.find((s) => s.section === translate.section)!.id, until: translate.id });
  await box.fill('algo');
  await page.getByRole('button', { name: 'Insert ñ' }).or(page.getByRole('button', { name: 'ñ', exact: true })).click();
  await expect(box).toHaveValue('algoñ');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'My answer means the same' }).click();
  await expect(page.getByText('Right', { exact: true })).toBeVisible();
  await expect.poll(async () => (await saved<Attempt>(page, 'attempts')).at(-1)).toMatchObject({ result: 'right', overruled: true, given: 'algoñ' });
  await visit(page, '/settings');
  await expect(page.getByText('You’ve reported one thing that looked wrong.')).toBeVisible();
});

test('a lesson still runs when the browser won’t save', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('espanol.preferences', '{"welcomed":true}');
    Object.defineProperty(IDBFactory.prototype, 'open', { value() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto('./#/day/1/lesson');
  await expect(page.getByRole('alert')).toContainText('isn’t saving your answers');
  const steps = await stepsFor(1);
  await takeLesson(page, 1, { until: steps.find((s) => s.id === 'explain')!.id });
  await expect(page.getByRole('heading', { name: (await lessonOf(1)).grammar.title })).toBeVisible();
});

test('days that aren’t written have no lesson page', async ({ page }) => {
  await enter(page, { route: '/day/21/lesson' });
  await expect(title(page)).toHaveText('There’s no page at this address');
});

for (let day = 1; day <= 20; day++) {
  test(`Day ${day}: every question accepts its answer`, async ({ page }, { project }) => {
    onlyChrome(project.name);
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await enter(page, { done: day - 1, route: `/day/${day}/lesson` });
    await takeLesson(page, day, { onStep: async (step) => { expect(await overflow(page), `${step.id} is wider than a small phone`).toBeLessThanOrEqual(0); } });
    await expect(title(page)).toHaveText(`Day ${day} is done`);
    const attempts = await saved<Attempt>(page, 'attempts');
    expect(attempts.filter((a) => a.result !== 'right').map((a) => a.key)).toEqual([]);
    expect(attempts).toHaveLength(exercisesOf(await lessonOf(day)).length);
  });
}

for (const [theme, day] of [['dark', 2], ['light', 17], ['dark', 5]] as const) {
  test(`accessibility checks pass on every kind of step in the ${theme} theme, Day ${day}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, { theme, done: day - 1, route: `/day/${day}/lesson` });
    const seen = new Set<string>();
    const { grammar, vocabulary, quiz } = await lessonOf(day);
    await takeLesson(page, day, {
      miss: new Set([grammar.practice[0]!.id, vocabulary.practice[1]!.id, quiz[0]!.id]),
      onStep: async (step, when) => {
        const kind = `${step.kind === 'exercise' ? step.exercise.type : step.kind} ${when}`;
        if (seen.has(kind)) return;
        seen.add(kind);
        expect(await axeProblems(page), step.id).toEqual([]);
      },
    });
    expect(seen.size).toBeGreaterThan(20);
  });
}

test('accessibility checks pass on the dashboard and practice pages with real history', async ({ page }) => {
  // Twelve full scans, which are slow when many browsers share one computer.
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['dark', 'light']) {
    await enter(page, { theme });
    await seed(page, history(20, Date.now()));
    for (const route of ['/progress', '/practice', '/practice/words', '/practice/speaking', '/', '/day/4']) {
      // Straight to the new page: opening it first would cancel its downloads half way.
      await page.evaluate((to) => window.history.replaceState(null, '', `#${to}`), route);
      await page.reload();
      await expect(title(page)).toBeVisible();
      await page.waitForTimeout(200);
      expect(await overflow(page), route).toBeLessThanOrEqual(0);
      expect(await axeProblems(page), `${theme} ${route}`).toEqual([]);
    }
  }
});
