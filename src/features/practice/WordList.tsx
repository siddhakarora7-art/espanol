import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { MAIN } from '../../content/clip-id.ts';
import { ButtonLink, Choice, PlayButton } from '../../design/controls.tsx';
import { Es, PageHeading } from '../../design/Text.tsx';
import { courseWord } from '../../engine/language.ts';
import { isLearned, isRetained } from '../../engine/memory.ts';
import { clipUrl } from '../../services/audio.ts';
import { db } from '../../services/db.ts';
import { SaveWord } from '../lesson/pages.tsx';

const FILTERS = [{ value: 'all', label: 'All' }, { value: 'new', label: 'New' }, { value: 'learned', label: 'Learned' }, { value: 'retained', label: 'Retained' }, { value: 'saved', label: 'Saved' }] as const;
type Filter = (typeof FILTERS)[number]['value'];
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function WordList() {
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const words = useLiveQuery(async () => {
    try {
      const now = Date.now();
      const [cards, saved] = await Promise.all([db.cards.toArray(), db.savedWords.toArray()]);
      const met = new Map<string, { state: 'new' | 'learned' | 'retained'; saved: boolean }>();
      for (const s of saved) met.set(s.word, { state: 'new', saved: true });
      for (const c of cards) {
        if (c.kind !== 'word') continue;
        const before = met.get(c.ref);
        const state = isRetained(c, now) ? 'retained' : isLearned(c) ? 'learned' : 'new';
        if (!before || before.state === 'new' || state === 'retained') met.set(c.ref, { state, saved: before?.saved ?? false });
      }
      return [...met].flatMap(([es, x]) => { const known = courseWord(es); return known ? [{ ...x, ...known }] : []; }).sort((a, b) => a.plan.day - b.plan.day);
    } catch { return []; }
  });
  const shown = words?.filter((w) => (filter === 'all' || (filter === 'saved' ? w.saved : filter === 'learned' ? w.state !== 'new' : w.state === filter)) && plain(`${w.word.es} ${w.word.en}`).includes(plain(search.trim())));
  return (
    <div className="column safe-x pt-12 pb-16">
      <PageHeading title="Your words" className="text-head wide font-bold">Your words</PageHeading>
      <p className="mt-4 max-w-prose text-soft">Learned means you recalled it on at least two different days. Retained means you still knew it after three weeks away, and probably still do.</p>
      {words?.length === 0
        ? <><p className="mt-8 text-lead">Words appear here as you meet them in lessons.</p><ButtonLink to="/" className="mt-5">Go to Today</ButtonLink></>
        : (
          <>
            <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-5">
              <Choice name="filter" legend="Show" options={FILTERS} value={filter} onChange={setFilter} />
              <label className="block"><span className="block font-semibold">Search</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Spanish or English" className="mt-3 min-h-11 w-64 max-w-full rounded-control border border-soft bg-ground px-3 placeholder:text-soft placeholder:opacity-100" /></label>
            </div>
            <p role="status" className="mt-6 text-soft">{shown ? `${shown.length} ${shown.length === 1 ? 'word' : 'words'}` : 'Loading your words'}</p>
            <ul className="mt-3 border-t border-line">
              {shown?.map(({ word, plan, state }) => (
                <li key={word.es} className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-x-4 border-b border-line py-2.5">
                  <PlayButton src={clipUrl(plan.day, MAIN, word.es)} text={word.es} />
                  <p className="leading-snug"><Es className="text-lead! font-bold">{word.es}</Es> <span>{word.en}</span><span className="block text-small text-soft">Day {plan.day}, {state}</span></p>
                  <div className="pt-2"><SaveWord word={word.es} day={plan.day} /></div>
                </li>
              ))}
            </ul>
          </>
        )}
    </div>
  );
}
