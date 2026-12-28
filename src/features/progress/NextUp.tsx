import { ButtonLink } from '../../design/controls.tsx';
import type { Recommendation } from '../../engine/summary.ts';
import { isWritten } from '../../services/lessons.ts';
import { conceptName } from '../day/outline.ts';

/** What to do next, and why. */
export function advice(r: Recommendation): { why: string; to?: string; action?: string } {
  switch (r.do) {
    case 'continue': return { why: `Day ${r.day} is open, and it’s waiting where you left it.`, to: `/day/${r.day}/lesson`, action: `Continue Day ${r.day}` };
    case 'review': return { why: 'Enough is ready for review that new material would crowd it out. Start with a short session.', to: '/review', action: 'Start a review' };
    case 'practise': return { why: `You’ve been missing about half the questions on this topic: ${conceptName(r.concept)}. Eight questions on it will help before you add more.`, to: `/review/${r.concept}`, action: 'Practise it' };
    case 'start': return isWritten(r.day)
      ? { why: `You’re ready for Day ${r.day}.`, to: `/day/${r.day}/lesson`, action: `Start Day ${r.day}` }
      : { why: `Day ${r.day} is next, but it isn’t written yet. You can see what it will cover.`, to: `/day/${r.day}`, action: `Open Day ${r.day}` };
    case 'nothing': return { why: 'You’ve finished every day, and nothing is due for review.' };
  }
}

/** On Today, speaks up only when something else should come before the next day. */
export function NextUp({ recommended, next }: { recommended: Recommendation; next: number }) {
  if (recommended.do === 'start' || recommended.do === 'nothing' || (recommended.do === 'continue' && recommended.day === next)) return null;
  const { why, to, action } = advice(recommended);
  return (
    <section aria-label="Before you go on" className="column safe-x pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-card bg-raised px-6 py-5">
        <p className="max-w-prose">{why}</p>
        {to && <ButtonLink to={to} look="main">{action}</ButtonLink>}
      </div>
    </section>
  );
}
