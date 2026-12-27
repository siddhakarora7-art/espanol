import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { useSummary } from '../../app/hooks.ts';
import { ButtonLink } from '../../design/controls.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { isDue } from '../../engine/memory.ts';
import { db } from '../../services/db.ts';
import { conceptName } from '../day/outline.ts';

const Row = ({ to, title, children }: { to: string; title: string; children: string }) => (
  <Link to={to} viewTransition className="grid gap-x-12 border-t border-line py-6 hover:bg-raised md:grid-cols-[16rem_1fr]">
    <h2 className="text-title wide font-semibold underline decoration-line underline-offset-6">{title}</h2>
    <p className="max-w-prose self-center text-soft">{children}</p>
  </Link>
);

export function Practice() {
  const summary = useSummary();
  const ready = useLiveQuery(async () => {
    try { const now = Date.now(); return (await db.cards.toArray()).filter((c) => isDue(c, now)).length; } catch { return 0; }
  });
  const started = (summary?.words.met ?? 0) > 0;
  return (
    <div className="column safe-x pt-12 pb-16">
      <PageHeading title="Practise" className="text-head wide font-bold">Practise</PageHeading>
      <section aria-labelledby="review" className="mt-8 mb-12 max-w-prose">
        <h2 id="review" className="sr-only">Review</h2>
        <p role="status" className="text-lead">
          {ready === undefined ? 'Checking what’s ready' : ready ? 'Some of what you’ve learned is ready to come back. A session is at most 20 questions, about five minutes, and starts with what you’re most likely to keep.'
            : started ? 'Nothing is due right now. Reviews come back when you’re about to forget something.' : 'Reviews start once you’ve met your first words, in Day 1.'}
        </p>
        {ready ? <ButtonLink to="/review" className="mt-6">Start a review</ButtonLink> : null}
      </section>
      <Row to="/practice/speaking" title="Speaking">Say lines aloud and compare yourself with the recording, or take a part in a conversation from a lesson.</Row>
      <Row to="/practice/lab" title="Grammar lab">Take sentences apart, fill in verb tables from memory, and see how the hard parts of Spanish fit together.</Row>
      <Row to="/world" title="Conversations">Ten situations with people who answer back, from ordering a coffee to calling for help. They’re on the World page.</Row>
      <Row to="/practice/words" title="Your words">Every word you’ve met, how well it’s holding, and the ones you saved.</Row>
      <section aria-labelledby="weak" className="grid gap-x-12 gap-y-3 border-y border-line py-6 md:grid-cols-[16rem_1fr]">
        <h2 id="weak" className="text-title wide font-semibold">Weak spots</h2>
        {summary?.weak.length
          ? <ul>{summary.weak.map((w) => (
              <li key={w.concept}><Link to={`/review/${w.concept}`} className="flex min-h-12 items-center justify-between gap-4 border-b border-line last:border-0 hover:bg-raised"><span className="underline decoration-soft underline-offset-4">{conceptName(w.concept)}</span><span className="shrink-0 text-soft">missed {w.wrong} of the last {w.of}</span></Link></li>
            ))}</ul>
          : <p className="max-w-prose self-center text-soft">None found. A grammar topic appears here once you’ve answered at least four questions on it and missed three in ten or more.</p>}
      </section>
    </div>
  );
}
