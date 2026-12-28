import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { useSummary } from '../../app/hooks.ts';
import { ButtonLink } from '../../design/controls.tsx';
import { Page } from '../../design/Sky.tsx';
import { Es } from '../../design/Text.tsx';
import { isDue } from '../../engine/memory.ts';
import { db } from '../../services/db.ts';
import { conceptName } from '../day/outline.ts';

const Tile = ({ to, title, es, children }: { to: string; title: string; es: string; children: string }) => (
  <Link to={to} viewTransition className="tile flex min-h-56 flex-col p-6 sm:p-7">
    <h2 className="h-mid">{title}</h2>
    <Es className="text-[1.75rem]! leading-none text-soft italic">{es}</Es>
    <p className="mt-auto max-w-prose pt-8 text-soft">{children}</p>
  </Link>
);

export function Practice() {
  const summary = useSummary();
  const ready = useLiveQuery(async () => {
    try { const now = Date.now(); return (await db.cards.toArray()).filter((c) => isDue(c, now)).length; } catch { return 0; }
  });
  const started = (summary?.words.met ?? 0) > 0;
  return (
    <Page
      title="Practise" es="A practicar"
      intro={<p role="status">{ready === undefined ? 'Checking what’s ready' : ready ? 'Some of what you’ve learned is ready to come back. A session is at most 20 questions, about five minutes, and starts with what you’re most likely to keep.'
        : started ? 'Nothing is due right now. Reviews come back when you’re about to forget something.' : 'Reviews start once you’ve met your first words, in Day 1.'}</p>}
      actions={ready ? <ButtonLink to="/review" look="field" className="min-h-14! px-8! text-lead!">Start a review</ButtonLink> : undefined}
    >
      <div className="column safe-x pt-8 sm:pt-12">
      <div className="grid gap-4 md:grid-cols-2">
        <Tile to="/practice/speaking" title="Speaking" es="Hablar">Say lines aloud and compare yourself with the recording, or take a part in a conversation from a lesson.</Tile>
        <Tile to="/practice/lab" title="Grammar lab" es="El laboratorio">Take sentences apart, fill in verb tables from memory, and see how the hard parts of Spanish fit together.</Tile>
        <Tile to="/world" title="Conversations" es="Conversaciones">Ten situations with people who answer back, from ordering a coffee to calling for help. They’re on the World page.</Tile>
        <Tile to="/practice/words" title="Your words" es="Tus palabras">Every word you’ve met, how well it’s holding, and the ones you saved.</Tile>
      </div>
      <section aria-labelledby="weak" className="panel mt-4 grid gap-x-12 gap-y-3 p-6 sm:p-7 md:grid-cols-[16rem_1fr]">
        <h2 id="weak" className="h-mid">Weak spots</h2>
        {summary?.weak.length
          ? <ul>{summary.weak.map((w) => (
              <li key={w.concept}><Link to={`/review/${w.concept}`} className="flex min-h-12 items-center justify-between gap-4 border-b border-line/50 last:border-0"><span className="underline decoration-soft underline-offset-4">{conceptName(w.concept)}</span><span className="shrink-0 text-soft">missed {w.wrong} of the last {w.of}</span></Link></li>
            ))}</ul>
          : <p className="max-w-prose self-center text-soft">None found. A grammar topic appears here once you’ve answered at least four questions on it and missed three in ten or more.</p>}
      </section>
      </div>
    </Page>
  );
}
