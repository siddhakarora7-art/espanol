import type { Page } from '@playwright/test';
import { lab } from '../../content/lab.ts';
import { countries } from '../../content/countries/index.ts';
import { scenes } from '../../content/scenes/index.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { talks } from '../../content/talks/index.ts';
import { verbs } from '../../content/verbs.ts';
import { conjugate, PERSON_LABELS } from '../../src/language/conjugate.ts';
import { newCard } from '../../src/engine/memory.ts';
import { after, follow, NEW, type Reply, type Talk, type TalkState } from '../../src/world/talk.ts';
import { axeProblems, enter, expect, overflow, saved, seed, test, visit } from './helpers.ts';

const h1 = { level: 1 } as const;
const DAY = 86_400_000;
const button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const dot = (page: Page, id: string) => page.locator(`[data-object="${id}"]`);
/** Presses a dot once the picture has stopped moving, as a person would. */
async function press(page: Page, id: string) {
  let before = '';
  await expect.poll(async () => { const was = before; before = JSON.stringify(await dot(page, id).boundingBox()); return was === before; }, { intervals: [60] }).toBe(true);
  await dot(page, id).click();
}
interface Kept { key: string; sitting: string; result: string }

/** What to say to reach an ending, found by trying everything. */
function wayTo(talk: Talk, ending: string): Reply[] {
  const seen = new Set<string>();
  const search = (id: string, state: TalkState): Reply[] | undefined => {
    if (id === ending) return [];
    const turn = talk.turns[id];
    const key = `${id} ${state.polite} ${[...state.flags].sort()}`;
    if (!turn || seen.has(key)) return undefined;
    seen.add(key);
    if (!turn.replies.length) return search(follow(turn.routes, state), state);
    for (const reply of turn.replies) {
      const now = after(state, reply);
      const rest = search(follow(reply.routes, now), now);
      if (rest) return [reply, ...rest];
    }
    return undefined;
  };
  const way = search(talk.start, NEW);
  if (!way) throw new Error(`${talk.id}: no way to ${ending}`);
  return way;
}
async function say(page: Page, replies: Reply[]) {
  const choices = page.getByRole('region', { name: 'What do you say?' });
  for (const reply of replies) await choices.getByRole('button', { name: reply.es, exact: true }).click();
  await button(page, 'See how it went').click();
}
const best = (t: Talk) => Object.values(t.endings).find((e) => e.outcome === 'great')!;

test('the map leads to every country, and no two names on it get in each other’s way', async ({ page }) => {
  await enter(page, { done: 20, route: '/world' });
  await expect(page.getByRole('region', { name: 'Countries' }).getByRole('link')).toHaveCount(countries.length);
  await expect(page.getByRole('region', { name: 'Countries' }).getByText('Open', { exact: true })).toHaveCount(4);
  const views = page.getByRole('group', { name: 'Part of the map' });
  const seen = new Set<string>();
  for (const view of ['Everywhere', 'Central America', 'The Caribbean', 'South America', 'Spain and Africa']) {
    await views.getByRole('button', { name: view }).click();
    await expect(views.getByRole('button', { name: view })).toHaveAttribute('aria-pressed', 'true');
    // Names are placed at once. Only the drawing takes time to move.
    const names = await page.locator('main a.absolute').evaluateAll((links) => links.map((a) => {
      const box = (a.querySelector('span:not(.size-6)') ?? a).getBoundingClientRect();
      return { to: a.getAttribute('href')!.replace(/^#\/world\//, ''), x: box.x, y: box.y, w: box.width, h: box.height };
    }));
    names.forEach((n) => seen.add(n.to));
    for (const [i, a] of names.entries()) for (const b of names.slice(i + 1)) {
      const covered = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 6;
      expect(covered, `${view}: ${a.to} covers ${b.to}`).toBe(false);
    }
  }
  expect([...seen].sort()).toEqual(countries.map((c) => c.id).sort());
  await views.getByRole('button', { name: 'South America' }).click();
  await page.locator('main a.absolute', { hasText: 'Uruguay' }).click();
  await expect(page.getByRole('heading', { ...h1, name: 'Uruguay' })).toBeVisible();
  await expect(page.getByText('Uruguay opens with Day 60')).toBeVisible();
});

test('every country has its page, its questions, and fits the smallest phone', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page, { done: 105, route: '/world' });
  await page.setViewportSize({ width: 320, height: 700 });
  for (const c of countries) {
    await visit(page, `/world/${c.id}`);
    await expect(page.getByRole('heading', { ...h1, name: c.name.es, exact: true })).toBeVisible();
    await expect(page.getByText(`Question 1 of ${c.challenge.length}`)).toBeVisible();
    expect(await overflow(page), c.id).toBeLessThanOrEqual(0);
  }
});

test('a country’s questions are explained, counted once and remembered', async ({ page }) => {
  const c = countries[0]!;
  await enter(page, { done: 5, route: `/world/${c.id}` });
  for (const [i, q] of c.challenge.entries()) {
    await expect(page.getByText(`Question ${i + 1} of ${c.challenge.length}`)).toBeVisible();
    const pick = i === 0 ? (q.answer + 1) % q.options.length : q.answer;
    await page.getByRole('group', { name: q.question }).getByRole('button').nth(pick).click();
    await expect(page.getByText(q.why)).toBeVisible();
    await button(page, /^(Next question|See how you did)$/).click();
  }
  await expect(page.getByText('Read the page again, then have another go.')).toBeVisible();
  const kept = await saved<Kept>(page, 'attempts');
  expect(kept.map((a) => [a.sitting, a.result])).toEqual(c.challenge.map((_, i) => ['explore', i ? 'right' : 'wrong']));
  await visit(page, '/world');
  await expect(page.getByRole('region', { name: 'Countries' }).getByRole('link', { name: c.name.es })).toContainText(`${c.challenge.length - 1} of ${c.challenge.length} questions right`);
});

for (const t of talks) {
  test(`the conversation “${t.title.en}” can be had to a great ending`, async ({ page }, { project }) => {
    test.skip(project.name !== 'mac-chrome' && t.id !== 'coffee', 'The pages are the same for all of them. One each is enough here.');
    await enter(page, { done: t.day - 1, route: `/talk/${t.id}` });
    await button(page, 'Open it early').click();
    await button(page, 'Start talking').click();
    await say(page, wayTo(t, best(t).id));
    await expect(page.getByRole('heading', { name: best(t).title })).toBeVisible();
    await expect(page.getByText(`Badge: ${t.ability}.`)).toBeVisible();
    expect(await saved(page, 'talks')).toMatchObject([{ talk: t.id, ending: best(t).id, hints: 0 }]);
    await page.reload();
    await visit(page, '/progress');
    await expect(page.getByRole('region', { name: 'Badges' }).getByRole('listitem').filter({ hasText: t.ability })).toContainText('Earned');
  });
}

test('other choices lead elsewhere, translations are counted, and better words are offered', async ({ page }) => {
  const t = talks.find((x) => x.id === 'coffee')!;
  const rough = Object.values(t.endings).find((e) => e.outcome === 'rough')!;
  await enter(page, { done: 10, route: '/talk/coffee' });
  await button(page, 'Start talking').click();
  await button(page, 'Show these in English').click();
  await expect(page.getByRole('region', { name: 'What do you say?' })).toContainText('A coffee.');
  const way = wayTo(t, rough.id);
  await page.getByRole('region', { name: 'What do you say?' }).getByRole('button', { name: `${way[0]!.es} ${way[0]!.en}`, exact: true }).click();
  await say(page, way.slice(1));
  await expect(page.getByRole('heading', { name: rough.title })).toBeVisible();
  await expect(page.getByText('You translated one line.')).toBeVisible();
  await expect(page.getByText('Better here:').first()).toBeVisible();
  await expect(page.getByText(/^You’ve found 1 of /)).toBeVisible();
  await button(page, 'Try for another ending').click();
  await say(page, wayTo(t, best(t).id));
  await expect(page.getByText(/^You’ve found 2 of /)).toBeVisible();
});

for (const s of scenes) {
  test(`everything in “${s.title.en}” can be reached and named, then found`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, { done: s.day, route: `/place/${s.id}` });
    // The drawing has arrived, whichever kind this browser can show.
    if (s.deep) await expect(page.getByRole('slider', { name: 'Look left or right' }).or(page.getByText('This device can’t show the place in 3D'))).toBeVisible({ timeout: 30_000 });
    else await expect(page.locator('[data-picture] svg')).toBeVisible();
    const spots = await page.locator('[data-object]').evaluateAll((all) => all.map((el) => { const b = el.getBoundingClientRect(); return { id: el.getAttribute('data-object')!, x: b.x + b.width / 2, y: b.y + b.height / 2 }; }));
    expect(spots).toHaveLength(s.objects.length);
    for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} and ${b.id} are too close to press`).toBeGreaterThanOrEqual(24);
    for (const [i, o] of s.objects.entries()) {
      await press(page, o.id);
      await expect(page.getByRole('region', { name: 'What you’re looking at' }).getByRole('status')).toContainText(o.es);
      await expect(page.getByText(`${i + 1} of ${s.objects.length} things looked at`)).toBeVisible();
    }
    await button(page, 'Find what people ask for').click();
    for (const [i, task] of s.tasks.entries()) {
      await expect(page.getByText(`asks, ${i + 1} of ${s.tasks.length}`)).toBeVisible();
      await press(page, i ? task.find : s.objects.find((o) => o.id !== task.find)!.id);
      await expect(page.getByRole('status').filter({ hasText: task.why })).toContainText(i ? 'Right' : 'Not quite');
      await button(page, /^(Next|Finish)$/).click();
    }
    await expect(page.getByText(`${s.tasks.length - 1} of ${s.tasks.length} at the first try`)).toBeVisible();
    expect((await saved<Kept>(page, 'attempts')).filter((a) => a.sitting === 'explore' && a.result === 'right')).toHaveLength(s.tasks.length - 1);
    await page.getByRole('link', { name: 'Go to the conversation' }).click();
    await expect(page.getByRole('heading', { ...h1, name: talks.find((t) => t.id === s.talk)!.title.es })).toBeVisible();
  });
}

test('without 3D, the café is a picture and works the same', async ({ page, problems }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.includes('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest); } as typeof real;
  });
  await enter(page, { done: 10, route: '/place/cafe' });
  await expect(page.getByText('This device can’t show the place in 3D')).toBeVisible({ timeout: 20_000 });
  expect(await page.locator('[data-picture] img').evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBeGreaterThan(1000);
  await dot(page, 'puerta').click();
  await expect(page.getByRole('region', { name: 'What you’re looking at' })).toContainText('the door');
  problems.length = 0; // The drawing library reports that it couldn't start.
});

test('word cards open, turn and become yours after a week', async ({ page }) => {
  const now = Date.now();
  await enter(page, { done: 8, route: '/world/cards/home' });
  const card = (es: string, gap: number) => ({ ...newCard('word', es, now - 20 * DAY), reps: 3, lastReview: now - DAY, due: now + 5 * DAY, longestGap: gap, stability: 9, difficulty: 5, state: 2, goodDays: 3 });
  await seed(page, { cards: [card('el libro', 8), card('la mesa', 6)] });
  await expect(page.getByText(/^1 of 192 are yours\./)).toBeVisible();
  await expect(button(page, /^el libro.*collected/)).toBeVisible();
  await expect(button(page, /^la mesa/)).not.toHaveAccessibleName(/collected/);
  await button(page, /^la mesa/).click();
  const open = page.getByRole('dialog');
  await expect(open.getByRole('heading', { name: 'la mesa' })).toBeVisible();
  await expect(open.getByText('I have a table and two chairs.')).toBeVisible();
  await expect(open.getByText('/la ˈme.sa/')).toBeVisible();
  await expect(open.getByText('Not collected yet.')).toBeVisible();
  await button(page, 'Previous').click();
  await expect(open.getByRole('heading', { name: 'el libro' })).toBeVisible();
  await expect(open.getByText('Collected: you knew this')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(open).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Topics' }).getByRole('link', { name: 'Collected' }).click();
  await expect(page.getByRole('main').getByRole('list').last().getByRole('button')).toHaveCount(1);
});

test('the sentence builder changes the sentence and says why', async ({ page }) => {
  await enter(page, { done: 20, route: '/practice/lab' });
  await page.getByRole('link', { name: /Sentence builder/ }).click();
  const sentence = page.getByRole('group', { name: 'The sentence' });
  await expect(sentence).toHaveText('Hablo español todos los días'.replace(/ (?=español|todos)/g, ''));
  await page.getByRole('radio', { name: 'she', exact: true }).check();
  await page.getByRole('radio', { name: 'ask for' }).check();
  await page.getByRole('radio', { name: 'Tomorrow' }).check();
  await page.getByRole('radio', { name: 'Question' }).check();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Is she going to ask for the bill tomorrow?');
  await expect(sentence).toContainText('va a pedir');
  await sentence.getByRole('button', { name: 'la cuenta' }).click();
  await expect(sentence.getByRole('button', { name: 'la cuenta' })).toHaveAttribute('aria-pressed', 'true');
});

test('verb tables can be searched, and filled in from memory for points', async ({ page }) => {
  await enter(page, { done: 20, route: '/practice/lab/verbs' });
  await page.getByRole('searchbox', { name: 'Find a verb' }).fill('to have');
  await button(page, /^tener/).click();
  await expect(page.getByRole('row', { name: /^yo/ })).toContainText('tengo');
  await page.getByRole('combobox', { name: 'Tense' }).selectOption('preterite');
  await expect(page.getByRole('row', { name: /^yo/ })).toContainText('tuve');
  await page.getByRole('combobox', { name: 'Tense' }).selectOption('present');
  await button(page, 'Fill it in from memory').click();
  await expect(page.getByText('this one is a warm-up')).toBeVisible();
  await page.getByLabel('yo', { exact: true }).fill('tengo');
  await page.keyboard.press('Enter');
  await expect(page.getByText('1 of 5')).toBeVisible();
  // A table you've just been shown proves nothing, so nothing was saved.
  expect(await saved(page, 'attempts')).toHaveLength(0);
  await button(page, 'Another verb').last().click();
  await expect(page.getByText('Only what you write counts.')).toBeVisible();
  const inf = (await page.getByRole('heading', { level: 2 }).textContent())!;
  await page.getByLabel(PERSON_LABELS.yo, { exact: true }).fill(conjugate(verbs[inf]!, 'present', 'yo'));
  await page.getByLabel(PERSON_LABELS.tu, { exact: true }).fill('zzz');
  await button(page, 'Check').click();
  await expect(page.getByText('1 of 5')).toBeVisible();
  await expect.poll(async () => (await saved<Kept>(page, 'attempts')).map((a) => [a.key, a.result]).sort()).toEqual([[`verb:${inf}:present:tu`, 'wrong'], [`verb:${inf}:present:yo`, 'right']]);
  await visit(page, '/progress');
  await expect(page.getByRole('region', { name: 'Level' })).toContainText('10 points so far');
});

test('the lab’s explainers answer back', async ({ page }) => {
  await enter(page, { done: 1, route: '/practice/lab/ser-estar' });
  await page.getByRole('radio', { name: 'aburrido' }).check();
  await expect(page.getByText(lab.pairs[1]!.estar.en)).toBeVisible();
  for (const [i, g] of lab.serEstar.entries()) {
    await page.getByRole('group', { name: g.en }).getByRole('button', { name: g.options[i ? g.options.indexOf(g.answer) : 1 - g.options.indexOf(g.answer)]!, exact: true }).click();
    await expect(page.getByText(g.why)).toBeVisible();
    await button(page, /^(Next question|See how you did)$/).click();
  }
  await expect(page.getByText(`${lab.serEstar.length - 1} of ${lab.serEstar.length}`)).toBeVisible();
  await visit(page, '/practice/lab/past');
  for (const [i, c] of lab.past.entries()) {
    await button(page, c.kind === 'line' ? 'It was going on' : 'It happened').click();
    await expect(page.getByRole('main').getByRole('status')).toContainText('Right');
    await button(page, i + 1 < lab.past.length ? 'Go on with the story' : 'Finish the story').click();
  }
  await expect(page.getByRole('heading', { name: 'That’s the whole story' })).toBeVisible();
  await expect(button(page, 'Hear the story')).toBeVisible();
  await visit(page, '/practice/lab/pronouns');
  await button(page, 'The coffee is “it”').click();
  await button(page, 'Mateo is “him”').click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('“se lo”');
  await expect(page.getByRole('main').getByText(lab.frames[0]!.both, { exact: true }).first()).toBeAttached();
  // None of this is evidence of a skill, and the page says so.
  expect(await saved(page, 'attempts')).toHaveLength(0);
});

test('sentences from lessons you’ve opened can be drilled', async ({ page }) => {
  await enter(page, { route: '/drill/gap' });
  await expect(page.getByText('Start Day 1, and there’ll be some here.')).toBeVisible();
  await enter(page, { done: 12, route: '/drill/order' });
  await expect(page.getByText('Word order, 1 of 8')).toBeVisible();
  await button(page, 'I don’t know').click();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  await visit(page, '/drill/nothing');
  await expect(page.getByRole('heading', { name: 'There’s no page at this address' })).toBeVisible();
});

test('today’s ideas stay the same until tomorrow, and tick themselves off', async ({ page }) => {
  await enter(page);
  await expect(page.getByRole('heading', { name: 'Ideas for today' })).toHaveCount(0);
  await enter(page, { done: 20 });
  const ideas = page.getByRole('region', { name: 'Ideas for today' }).getByRole('link');
  await expect(ideas).toHaveCount(3);
  const before = await ideas.allTextContents();
  await page.reload();
  await expect(ideas).toHaveText(before);
  // Whichever they are, one of them can be done.
  const now = Date.now();
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('espanol.ideas')!) as { ids: string[] }).ids[0]!);
  const [kind, name] = id.split(':');
  const explore = (key: string, count: number) => ({ attempts: Array.from({ length: count }, (_, i) => ({ at: now, day: 1, key: `${key}-${i}`, sitting: 'explore', skill: 'reading', concepts: [], cefr: 'A1', produce: false, result: 'right' })) });
  if (kind === 'talk') await seed(page, { talks: [{ at: now, talk: name, ending: 'x', hints: 0, replies: 3, polite: 1, clear: 1 }] });
  else if (kind === 'scene') await seed(page, explore(`scene:${name}`, 9));
  else if (kind === 'place') await seed(page, explore(`place:${name}`, 9));
  else throw new Error(`Nothing weak and nothing due, so the first idea should be out in the world, not ${id}`);
  await expect(ideas.first()).toContainText('Done');
  await page.evaluate(() => localStorage.setItem('espanol.ideas', '{broken'));
  await page.reload();
  await expect(ideas).toHaveCount(3);
});

test('a finished lesson says what it earned', async ({ page }) => {
  await enter(page, { done: 1, route: '/day/1/lesson' });
  const plan = syllabus.days[0]!;
  await seed(page, { attempts: Array.from({ length: 4 }, (_, i) => ({ at: Date.now() - 1000 + i, day: 1, key: `v${i}`, sitting: 'lesson', skill: 'vocabulary', concepts: [], cefr: plan.cefr, produce: i > 1, result: 'right' })) });
  await visit(page, '/progress');
  await expect(page.getByRole('region', { name: 'Level' })).toContainText('30 points so far. 70 points to level 2.');
});

const PAGES = ['/world', '/world/mexico', '/world/cuba', '/world/cards/greetings', '/world/cards/collected', '/practice/lab', '/practice/lab/sentence', '/practice/lab/verbs', '/practice/lab/ser-estar', '/practice/lab/past', '/practice/lab/pronouns', '/drill/order', '/talk/meeting', '/place/restaurante', '/place/cafe', '/', '/progress'];
for (const theme of ['dark', 'light']) {
  test(`accessibility checks pass across the world and the lab in the ${theme} theme`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, { done: 20, theme });
    for (const route of PAGES) {
      await visit(page, route);
      await expect(page.getByRole('heading', h1).first()).toBeVisible();
      if (route === '/world') await expect(page.getByRole('region', { name: 'Countries' })).toBeVisible();
      expect((await axeProblems(page)).map((p) => `${route}: ${p}`)).toEqual([]);
    }
    await visit(page, '/world/cards/home');
    await button(page, /^la mesa/).click();
    await expect(page.getByRole('dialog').getByText('I have a table and two chairs.')).toBeVisible();
    expect(await axeProblems(page)).toEqual([]);
    await page.keyboard.press('Escape');
    // The states that only appear once you've begun.
    const t = talks.find((x) => x.id === 'meeting')!;
    await visit(page, '/talk/meeting');
    await button(page, 'Start talking').click();
    expect(await axeProblems(page)).toEqual([]);
    await say(page, wayTo(t, best(t).id));
    await expect(page.getByRole('heading', { name: best(t).title })).toBeVisible();
    expect(await axeProblems(page)).toEqual([]);
    await visit(page, '/place/restaurante');
    await button(page, 'Find what people ask for').click();
    await dot(page, scenes.find((s) => s.id === 'restaurante')!.objects[0]!.id).click();
    expect(await axeProblems(page)).toEqual([]);
  });
}

test('the new pages fit every width', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page, { done: 20 });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    for (const route of PAGES) {
      await visit(page, route);
      await expect(page.getByRole('heading', h1).first()).toBeVisible();
      if (route === '/world') await expect(page.getByRole('region', { name: 'Countries' })).toBeVisible();
      expect(await overflow(page), `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});
