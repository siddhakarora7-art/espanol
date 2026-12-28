import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { NotFound } from '../../app/Problems.tsx';
import { ButtonLink } from '../../design/controls.tsx';
import { Page } from '../../design/Sky.tsx';
import { Es } from '../../design/Text.tsx';
import { Builder } from './Builder.tsx';
import { Past } from './Past.tsx';
import { Pronouns } from './Pronouns.tsx';
import { SerEstar } from './SerEstar.tsx';
import { Verbs } from './Verbs.tsx';

const TOOLS: { id: string; name: string; es: string; about: string; page: () => ReactNode }[] = [
  { id: 'sentence', name: 'Sentence builder', es: 'Construye frases', about: 'Change who, when or how, and watch what happens to the sentence.', page: Builder },
  { id: 'verbs', name: 'Verb tables', es: 'Tablas de verbos', about: 'More than 300 verbs in every tense. Fill them in from memory to earn points.', page: Verbs },
  { id: 'ser-estar', name: 'Ser or estar', es: '¿Ser o estar?', about: 'Two verbs for “to be”, and what changes when you swap them.', page: SerEstar },
  { id: 'past', name: 'The two pasts', es: 'Los dos pasados', about: 'Tell a short story and choose what’s background and what happens.', page: Past },
  { id: 'pronouns', name: 'Where pronouns go', es: '¿Dónde va el pronombre?', about: 'Turn the coffee into “it” and Mateo into “him”, and see where they land.', page: Pronouns },
];
const DRILLS = [
  { to: '/drill/order', name: 'Word order', es: 'En orden', about: 'Drag eight sentences into order, from lessons you’ve opened.' },
  { to: '/drill/gap', name: 'Fill the gaps', es: '¿Qué falta?', about: 'Eight sentences with a piece missing, from lessons you’ve opened.' },
];

export function Lab() {
  const { tool } = useParams();
  if (!tool) return (
    <Page title="Grammar lab" es="El laboratorio" intro="Take Spanish apart and put it back together. Open any of these whenever you like, even before its lesson.">
      <ul className="column safe-x grid gap-4 pt-8 sm:grid-cols-2 sm:pt-12 lg:grid-cols-3">
        {[...TOOLS.map((t) => ({ ...t, to: `/practice/lab/${t.id}` })), ...DRILLS].map((t, i) => (
          <li key={t.to} className={i === 0 || i === 6 ? 'lg:col-span-2' : ''}><Link to={t.to} viewTransition className="tile flex h-full min-h-52 flex-col p-6"><span className="h-mid">{t.name}</span><Es className="text-[1.6rem]! leading-none text-soft italic">{t.es}</Es><span className="mt-auto max-w-prose pt-7 text-soft">{t.about}</span></Link></li>
        ))}
      </ul>
    </Page>
  );
  const found = TOOLS.find((t) => t.id === tool);
  if (!found) return <NotFound />;
  const { page: Tool } = found;
  return (
    <Page title={found.name} es={found.es} actions={<ButtonLink to="/practice/lab" look="glass">Back to the grammar lab</ButtonLink>}>
      <div className="column safe-x pt-9 sm:pt-12"><Tool key={tool} /></div>
    </Page>
  );
}

/** One stretch of a lab page. */
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="mt-14"><h2 className="mb-5 h-mid">{title}</h2>{children}</section>;
