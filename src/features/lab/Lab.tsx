import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { NotFound } from '../../app/Problems.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { Builder } from './Builder.tsx';
import { Past } from './Past.tsx';
import { Pronouns } from './Pronouns.tsx';
import { SerEstar } from './SerEstar.tsx';
import { Verbs } from './Verbs.tsx';

const TOOLS: { id: string; name: string; about: string; page: () => ReactNode }[] = [
  { id: 'sentence', name: 'Sentence builder', about: 'Change who, when or how, and watch what happens to the sentence.', page: Builder },
  { id: 'verbs', name: 'Verb tables', about: 'More than 300 verbs in every tense. Fill them in from memory to earn points.', page: Verbs },
  { id: 'ser-estar', name: 'Ser or estar', about: 'Two verbs for “to be”, and what changes when you swap them.', page: SerEstar },
  { id: 'past', name: 'The two pasts', about: 'Tell a short story and choose what’s background and what happens.', page: Past },
  { id: 'pronouns', name: 'Where pronouns go', about: 'Turn the coffee into “it” and Mateo into “him”, and see where they land.', page: Pronouns },
];
const DRILLS = [
  { to: '/drill/order', name: 'Word order', about: 'Drag eight sentences into order, from lessons you’ve opened.' },
  { to: '/drill/gap', name: 'Fill the gaps', about: 'Eight sentences with a piece missing, from lessons you’ve opened.' },
];

export function Lab() {
  const { tool } = useParams();
  if (!tool) return (
    <div className="column safe-x pt-12 pb-16">
      <PageHeading title="Grammar lab" className="text-head wide font-bold">Grammar lab</PageHeading>
      <p className="mt-3 mb-8 max-w-prose text-lead">Take Spanish apart and put it back together. Open any of these whenever you like, even before its lesson.</p>
      <ul className="border-b border-line">
        {[...TOOLS.map((t) => ({ ...t, to: `/practice/lab/${t.id}` })), ...DRILLS].map((t) => (
          <li key={t.to}><Link to={t.to} viewTransition className="grid gap-x-12 border-t border-line py-5 hover:bg-raised md:grid-cols-[16rem_1fr]"><span className="text-lead font-semibold underline decoration-line underline-offset-6">{t.name}</span><span className="max-w-prose self-center text-soft">{t.about}</span></Link></li>
        ))}
      </ul>
    </div>
  );
  const found = TOOLS.find((t) => t.id === tool);
  if (!found) return <NotFound />;
  const { page: Tool } = found;
  return (
    <div className="column safe-x pt-6 pb-16">
      <Link to="/practice/lab" viewTransition className="-ml-1 inline-flex min-h-11 items-center px-1 text-soft underline-offset-4 hover:underline">Back to the grammar lab</Link>
      <PageHeading title={found.name} className="mt-2 text-head wide font-bold">{found.name}</PageHeading>
      <Tool key={tool} />
    </div>
  );
}

/** One stretch of a lab page. */
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="mt-12 border-t border-line pt-8"><h2 className="mb-5 text-title wide font-semibold">{title}</h2>{children}</section>;
