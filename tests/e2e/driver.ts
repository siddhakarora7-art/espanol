import type { Page } from '@playwright/test';
import { syllabus } from '../../content/syllabus/index.ts';
import type { DayLesson, Exercise } from '../../src/content/schema.ts';
import { acceptedAnswers, check } from '../../src/engine/answers.ts';
import { stepsOf, type Step } from '../../src/engine/steps.ts';

export const lessonOf = async (day: number): Promise<DayLesson> => (await import(`../../content/days/day-${String(day).padStart(3, '0')}.ts`)).lesson;
export const stepsFor = async (day: number) => stepsOf(await lessonOf(day), syllabus.days[day - 1]!);

const button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
export const next = (page: Page) => button(page, /^(Next|Start|Practise it|Go to the questions)$/).click();

/** The order in which to tap the tiles so that they spell an accepted sentence. */
function tileOrder(e: Extract<Exercise, { type: 'order' }>): number[] {
  const search = (used: number[]): number[] | undefined => {
    if (used.length === e.words.length) return check(e, used.map((i) => e.words[i]).join(' ')).result === 'right' ? used : undefined;
    const target = e.accepted[0]!.toLowerCase().replace(/[¿?¡!.,;:]/g, '');
    for (let i = 0; i < e.words.length; i++) {
      if (used.includes(i)) continue;
      const soFar = [...used, i].map((j) => e.words[j]).join(' ').toLowerCase().replace(/[¿?¡!.,;:]/g, '');
      if (target.startsWith(soFar)) { const found = search([...used, i]); if (found) return found; }
    }
    return undefined;
  };
  return search([])!;
}

/** Answers the exercise on screen the way a person would, rightly or wrongly, without moving on. */
export async function answer(page: Page, e: Exercise, right = true) {
  if (e.type === 'choice' || e.type === 'truefalse') {
    const at = e.type === 'choice' ? e.answer : e.answer ? 0 : 1;
    const count = e.type === 'choice' ? e.options.length : 2;
    await page.getByRole('group', { name: 'Answers' }).getByRole('button').nth(right ? at : (at + 1) % count).click();
  } else if (e.type === 'match') {
    const [first, second] = [page.getByRole('group', { name: 'First column' }), page.getByRole('group', { name: 'Second column' })];
    const tap = async (a: string, b: string) => {
      await first.getByRole('button', { name: a, exact: true, disabled: false }).first().click();
      await second.getByRole('button', { name: b, exact: true, disabled: false }).first().click();
    };
    if (!right) for (const i of [1, 2]) await tap(e.pairs[0]![0], e.pairs[i]![1]);
    for (const [a, b] of e.pairs) await tap(a, b);
  } else if (e.type === 'order') {
    const order = right ? tileOrder(e) : [0];
    const tiles = page.getByRole('group', { name: 'Words to use' });
    for (const i of order) await tiles.getByRole('button', { name: `${e.words[i]}, add`, exact: true }).first().click();
    await button(page, /^(Check|Next)$/).click();
  } else {
    await page.getByRole('main').getByRole('textbox').fill(right ? acceptedAnswers(e)[0]! : 'zzz');
    await button(page, /^(Check|Next)$/).click();
  }
}

/** Gets through a review, saying every word was known and giving up on every exercise. */
export async function finishReview(page: Page) {
  for (let i = 0; i < 60; i++) {
    const show = button(page, 'Show the meaning');
    const giveUp = button(page, 'I don’t know');
    await show.or(giveUp).or(button(page, /^(Next|Start|Practise it)$/)).or(page.getByRole('heading', { name: / remembered$/ })).first().waitFor();
    if (await show.isVisible()) { await show.click(); await button(page, /^(Knew it|Next)$/).click(); }
    else if (await giveUp.isVisible()) { await giveUp.click(); await next(page); }
    else return;
  }
}

/** Takes a whole day from wherever it is open, getting the exercises in `miss` wrong the first time. */
export async function takeLesson(page: Page, day: number, { miss = new Set<string>(), from = 'welcome', until, onStep }: {
  miss?: ReadonlySet<string>; from?: string; until?: string; onStep?: (step: Step, when: 'shown' | 'answered') => Promise<void>;
} = {}) {
  const steps = await stepsFor(day);
  const assessed = syllabus.days[day - 1]!.kind !== 'lesson';
  for (const step of steps.slice(steps.findIndex((s) => s.id === from))) {
    if (step.id === until) return;
    const missed = steps.flatMap((s) => (s.kind === 'exercise' && s.section === step.section && miss.has(s.exercise.id) ? [s.exercise] : []));
    if (step.kind === 'again' && !missed.length) continue;
    if (step.kind === 'results') await page.getByRole('heading', { name: 'Your results' }).waitFor();
    if (step.kind !== 'exercise') await onStep?.(step, 'shown');
    if (step.kind === 'finish') return;
    if (step.kind === 'exercise') {
      const own = steps.filter((s) => s.kind === 'exercise' && s.section === step.section);
      await page.getByText(new RegExp(`^(Exercise|Question) ${own.indexOf(step) + 1} of ${own.length}`)).waitFor();
      await onStep?.(step, 'shown');
      await answer(page, step.exercise, !miss.has(step.exercise.id));
      if (assessed && step.section === 'quiz') { if (step.exercise.type === 'choice' || step.exercise.type === 'truefalse' || step.exercise.type === 'match') await next(page); continue; }
      await onStep?.(step, 'answered');
      await next(page);
    } else if (step.kind === 'again') {
      for (const e of missed) { await answer(page, e); await next(page); }
    } else if (step.kind === 'warmup' || step.kind === 'recall') {
      await finishReview(page);
      const nothing = page.getByRole('heading', { name: /^(Review|Today’s words)$/ });
      if (await nothing.isVisible()) await next(page);
    } else await next(page);
  }
}
