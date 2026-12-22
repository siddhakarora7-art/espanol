import { syllabus } from '../../content/syllabus/index.ts';
import { dateKey } from '../../src/engine/dates.ts';
import { newCard, recallChance, review, type ReviewCard } from '../../src/engine/memory.ts';
import type { Attempt } from '../../src/engine/skills.ts';

const DAY = 86_400_000;

/** Made-up but plausible records of someone who has studied `done` days, with gaps. For tests only. */
export function history(done: number, now: number) {
  const start = now - Math.round(done * 1.6) * DAY;
  let n = 7;
  const random = () => (n = (n * 48271) % 2147483647) / 2147483647;
  const cards: ReviewCard[] = [], attempts: Attempt[] = [], studyTime = [], lessonProgress = [], assessments = [];
  for (let i = 0; i < done; i++) {
    const plan = syllabus.days[i]!;
    const at = start + Math.round(i * 1.6) * DAY;
    lessonProgress.push({ day: plan.day, startedAt: at, completedAt: at + 3_000_000, step: 'finish', activeSeconds: 3000 });
    studyTime.push({ date: dateKey(at), seconds: 1800 + Math.round(random() * 2400) });
    for (const word of plan.words) {
      let card = review(newCard('word', word.es, at), 'good', at);
      for (let k = 0; k < 8 && card.due < now - DAY; k++) card = review(card, random() < 0.12 ? 'again' : 'good', card.due + Math.round(random() * 2) * DAY);
      if (recallChance(card, now) >= 0) cards.push(card);
    }
    for (let k = 0; k < 40; k++) {
      const skill = (['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing'] as const)[k % 6]!;
      const concepts = skill === 'grammar' || skill === 'writing' ? (plan.introduces.length ? plan.introduces : plan.revisits).slice(0, 1) : [];
      const hard = concepts[0] ? concepts[0].length % 3 === 0 : skill === 'listening';
      attempts.push({ at: at + k * 40_000, day: plan.day, key: `x${k}`, sitting: 'lesson', skill, concepts, cefr: plan.cefr, produce: k % 2 === 0, result: random() < (hard ? 0.45 : 0.08) ? 'wrong' : 'right', given: '' });
    }
    if (plan.kind !== 'lesson') assessments.push({ day: plan.day, at: at + 2_900_000, scores: (['vocabulary', 'grammar', 'listening', 'reading'] as const).map((skill) => ({ skill, right: 4 + Math.round(random() * 2), of: 6 })) });
  }
  return { lessonProgress, cards, attempts, studyTime, assessments };
}
