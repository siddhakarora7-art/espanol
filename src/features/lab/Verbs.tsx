import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { syllabus } from '../../../content/syllabus/index.ts';
import { verbs } from '../../../content/verbs.ts';
import { useCourse, useVoices } from '../../app/hooks.ts';
import { tensesTaught } from '../../content/coverage.ts';
import { Button } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import { Es } from '../../design/Text.tsx';
import { check, type Result } from '../../engine/answers.ts';
import { AccentKeys } from '../../exercises/inputs.tsx';
import { conjugate, gerund, participle, PERSON_LABELS, PERSONS, TENSES, type Person, type Tense } from '../../language/conjugate.ts';
import { TENSE_LABELS } from '../../language/labels.ts';
import { saveReviewAnswer } from '../../services/record.ts';
import { speech } from '../../services/speech.ts';
import { planOf } from '../day/outline.ts';

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ALL = Object.values(verbs).sort((a, b) => a.inf.localeCompare(b.inf, 'es'));
/** The day each tense is taught. */
const FROM = new Map<string, number>();
for (const d of syllabus.days) for (const t of tensesTaught(d.day, syllabus)) if (!FROM.has(t)) FROM.set(t, d.day);
/** Forms used only in some countries. They're shown, but not asked for. */
const LOCAL: Partial<Record<Person, string>> = { vos: 'Argentina, Uruguay and parts of Central America', vosotros: 'Spain' };
const label = (t: Tense) => TENSE_LABELS[t].charAt(0).toUpperCase() + TENSE_LABELS[t].slice(1);

export function Verbs() {
  const { done } = useCourse();
  const [inf, setInf] = useState('hablar');
  const [tense, setTense] = useState<Tense>('present');
  const [search, setSearch] = useState('');
  const [filling, setFilling] = useState(false);
  const voices = useVoices();
  const verb = verbs[inf]!;
  const command = tense === 'imperative' || tense === 'negativeImperative';
  const persons = PERSONS.filter((p) => !(command && p === 'yo'));
  const found = search.trim() ? ALL.filter((v) => plain(`${v.inf} ${v.en}`).includes(plain(search.trim()))).slice(0, 8) : [];
  const known = useMemo(() => {
    const met = syllabus.days.filter((d) => done.has(d.day)).flatMap((d) => [...d.words.filter((w) => w.pos === 'verb').map((w) => w.es), ...d.introduces.flatMap((c) => syllabus.concepts[c]?.verbs ?? [])]).filter((v) => verbs[v]);
    return met.length > 2 ? [...new Set(met)] : ['hablar', 'comer', 'vivir', 'ser', 'estar', 'tener', 'ir'];
  }, [done]);
  // A table you've just looked at proves nothing about your memory, so filling it in isn't counted.
  const seen = useRef(new Set<string>());
  const choose = (v: string) => { setInf(v); setSearch(''); };
  const another = () => {
    // One you haven't just looked at, so that filling it in counts, for as long as there are any.
    const others = known.filter((v) => v !== inf), fresh = others.filter((v) => !seen.current.has(`${v} ${tense}`));
    const pool = fresh.length ? fresh : others;
    choose(pool[Math.floor(Math.random() * pool.length)]!);
  };
  const from = FROM.get(tense);
  const here = `${inf} ${tense}`;
  useEffect(() => { if (!filling) seen.current.add(here); }, [here, filling]);
  return (
    <>
      <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
        <div>
          <label className="block"><span className="block font-semibold">Find a verb</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Spanish or English" className="mt-2 min-h-12 w-full rounded-control border border-soft bg-card px-3 placeholder:text-soft placeholder:opacity-100" /></label>
          {search.trim() && (found.length
            ? <ul aria-label="Verbs found" className="mt-2 rows">{found.map((v) => <li key={v.inf} className=""><button type="button" onClick={() => choose(v.inf)} className="flex min-h-11 w-full items-center gap-3 text-left hover:bg-raised"><Es className="font-bold">{v.inf}</Es><span className="text-soft">{v.en}</span></button></li>)}</ul>
            : <p role="status" className="mt-2 text-soft">No verb like that here. Try its infinitive, such as “comer”.</p>)}
        </div>
        <label className="block"><span className="block font-semibold">Tense</span>
          <select value={tense} onChange={(e) => setTense(e.target.value as Tense)} className="mt-2 min-h-12 w-full rounded-control border border-soft bg-card px-3">
            {TENSES.map((t) => <option key={t} value={t}>{label(t)}{FROM.has(t) ? `, from Day ${FROM.get(t)}` : ''}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div><h2><Es className="text-head! leading-none font-extrabold">{verb.inf}</Es></h2><p className="mt-2 text-lead">{verb.en}</p><p className="mt-1 text-soft">{label(tense)}{from !== undefined && !done.has(from) && `. You start learning it on Day ${from}`}</p></div>
        <div className="flex flex-wrap gap-3">{!filling && <Button onClick={() => setFilling(true)}>Fill it in from memory</Button>}<Button look="quiet" onClick={another}>Another verb</Button></div>
      </div>
      {filling
        ? <Fill key={here} counts={!seen.current.has(here)} onShown={() => seen.current.add(here)} inf={inf} tense={tense} persons={persons.filter((p) => !LOCAL[p])} onNext={another} onStop={() => setFilling(false)} />
        : (
          <>
            <table className="mt-6 w-full max-w-2xl text-left">
              <caption className="sr-only">{verb.inf}, {TENSE_LABELS[tense]}</caption>
              <thead className="sr-only"><tr><th scope="col">Person</th><th scope="col">Form</th></tr></thead>
              <tbody>
                {persons.map((p) => (
                  <tr key={p} className="border-b border-line first:border-t">
                    <th scope="row" className="py-2.5 pr-4 font-normal text-soft"><Es>{PERSON_LABELS[p]}</Es>{LOCAL[p] && <span className="block text-small">{LOCAL[p]}</span>}</th>
                    <td className="py-1.5"><span className="flex min-h-11 items-center justify-between gap-3"><Es className="text-lead! font-bold">{conjugate(verb, tense, p)}</Es>
                      {voices.length > 0 && <button type="button" onClick={() => speech.say(conjugate(verb, tense, p))} className="grid size-11 shrink-0 place-items-center rounded-control border border-line hover:bg-raised"><Icon name="play" className="size-4" /><span className="sr-only">Hear <span lang="es">{conjugate(verb, tense, p)}</span></span></button>}
                    </span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 max-w-prose">Doing it right now: <Es className="font-bold">{gerund(verb)}</Es>. Already done: <Es className="font-bold">{participle(verb)}</Es>.</p>
            <p className="mt-2 max-w-prose text-soft">{voices.length > 0 ? 'These are read by your device’s own Spanish voice.' : 'This device has no Spanish voice, so these can’t be read aloud. The tables in your lessons are recorded.'}</p>
          </>
        )}
    </>
  );
}

function Fill({ inf, tense, persons, counts, onShown, onNext, onStop }: { inf: string; tense: Tense; persons: Person[]; counts: boolean; onShown: () => void; onNext: () => void; onStop: () => void }) {
  const [given, setGiven] = useState<Partial<Record<Person, string>>>({});
  const [results, setResults] = useState<Partial<Record<Person, Result>>>();
  const [failed, setFailed] = useState(false);
  // Decided once, when this verb comes up.
  const [real] = useState(counts);
  const field = useRef<HTMLInputElement>(null) as RefObject<HTMLInputElement | null>;
  const [active, setActive] = useState<Person>(persons[0]!);
  // A few compound tenses never get a day of their own. They belong with the last ones.
  const day = FROM.get(tense) ?? Math.max(...FROM.values());
  const submit = () => {
    if (results) return;
    const marked = Object.fromEntries(persons.map((p) => [p, check({ id: 'verb', type: 'conjugate', inf, tense, person: p, why: '' }, given[p]?.trim() ?? '').result])) as Record<Person, Result>;
    setResults(marked);
    onShown();
    if (!real) return;
    // An empty box is a form you didn't try, so it isn't kept.
    const plan = planOf(day);
    Promise.all(persons.filter((p) => given[p]?.trim()).map((p) => saveReviewAnswer(`verb:${inf}:${tense}:${p}`, plan, { skill: 'grammar', concepts: [], cefr: plan.cefr, produce: true }, marked[p], given[p]))).catch(() => setFailed(true));
  };
  const right = results ? persons.filter((p) => results[p] !== 'wrong').length : 0;
  return (
    <form className="mt-6 max-w-2xl" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <p className="mb-4 max-w-prose text-soft">{real ? 'Leave a box empty if you don’t know. Only what you write counts.' : 'You’ve just seen this table, so this one is a warm-up. The next verb counts.'}</p>
      {persons.map((p, i) => {
        const result = results?.[p], form = conjugate(verbs[inf]!, tense, p);
        return (
          <div key={p} className="grid items-center gap-x-4 gap-y-1 border-b border-line py-2.5 first:border-t sm:grid-cols-[13rem_1fr]">
            <label htmlFor={`form-${p}`}><Es className="text-soft">{PERSON_LABELS[p]}</Es></label>
            <div className="flex flex-wrap items-center gap-x-4">
              <input
                id={`form-${p}`} lang="es" value={given[p] ?? ''} readOnly={results !== undefined} autoFocus={i === 0} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} aria-invalid={result === 'wrong'} aria-describedby={result ? `result-${p}` : undefined}
                onFocus={(e) => { field.current = e.currentTarget; setActive(p); }} onChange={(e) => setGiven({ ...given, [p]: e.target.value })}
                className="es min-h-11 w-52 max-w-full rounded-control border border-soft bg-card px-3 read-only:border-line"
              />
              {result && <p id={`result-${p}`} className={result === 'wrong' ? 'text-bad' : 'text-good'}>{result === 'right' ? 'Right' : <>{result === 'nearly' ? 'Nearly' : 'It’s'} <Es className="font-bold">{form}</Es></>}</p>}
            </div>
          </div>
        );
      })}
      {!results && <AccentKeys target={field} onInsert={(text) => setGiven({ ...given, [active]: text })} />}
      {failed && <p role="alert" className="mt-4 text-bad">These answers couldn’t be saved. Check that your device has free space.</p>}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {results
          ? <><p role="status" className="mr-3 text-lead font-semibold">{right} of {persons.length}</p><Button autoFocus onClick={onNext}>Another verb</Button></>
          : <Button type="submit">Check</Button>}
        <Button look="quiet" onClick={onStop}>Show the table</Button>
      </div>
    </form>
  );
}
