import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { NotFound } from '../../app/Problems.tsx';
import { useWorld } from '../../app/world.ts';
import { phaseOf, WORLD } from '../../content/phases.ts';
import { PlayButton } from '../../design/controls.tsx';
import { Field } from '../../design/Field.tsx';
import { Es, fit, PageHeading } from '../../design/Text.tsx';
import { clipUrl } from '../../services/audio.ts';
import { saveExplored } from '../../services/record.ts';
import type { Country } from '../../world/country.ts';
import { planOf } from '../day/outline.ts';
import { Line } from '../lesson/pages.tsx';
import { Early } from './Early.tsx';
import { Questions } from './Questions.tsx';
import { outline } from './WorldMap.tsx';

const Part = ({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-x-12 gap-y-5 border-t border-line py-10 first:border-t-0 lg:grid-cols-[16rem_1fr]">
    <div><h2 id={id} className="text-title wide font-semibold">{title}</h2>{intro && <p className="mt-3 max-w-prose text-soft">{intro}</p>}</div>
    <div className="min-w-0">{children}</div>
  </section>
);

export function CountryPage() {
  const { country: id } = useParams();
  const world = useWorld();
  if (!world) return <Field phase={1} className="min-h-[50dvh]"><span className="sr-only">Loading</span></Field>;
  const at = world.countries.findIndex((c) => c.id === id), c = world.countries[at];
  if (!c) return <NotFound />;
  const [before, after] = [world.countries[at - 1], world.countries[at + 1]];
  return (
    <div data-phase={phaseOf(c.day)} key={c.id}>
      <Field phase={phaseOf(c.day)}>
        <div className="column safe-x @container grid items-end gap-x-10 pt-8 pb-10 md:grid-cols-[1fr_minmax(0,24rem)] md:pb-12 md:pt-24">
          <div className="min-w-0 max-md:order-2">
            <Link to="/world" viewTransition className="-ml-1 inline-flex min-h-11 items-center px-1 text-on-field-soft underline-offset-4 hover:underline">Back to the map</Link>
            <PageHeading title={c.name.en} lang="es" className="headline text-balance [--tallest:min(7.5rem,16svh)]" style={fit(c.name.es)}>{c.name.es}</PageHeading>
            {c.name.en !== c.name.es && <p className="mt-2 text-title">{c.name.en}</p>}
            <p className="mt-4 max-w-prose text-lead">{c.intro}</p>
          </div>
          <svg viewBox="0 0 400 400" aria-hidden="true" className="mx-auto h-[min(24rem,42svh)] w-full max-md:h-44"><path d={outline(c.id)} fillRule="evenodd" fill="currentColor" opacity="0.9" /></svg>
        </div>
      </Field>
      <div className="column safe-x pt-2 pb-16">
        <Early day={c.day} what={c.name.en} wrap={(notice) => <div className="py-10">{notice}</div>}><Contents c={c} /></Early>
        <nav aria-label="Other countries" className="flex flex-wrap justify-between gap-x-10 gap-y-2 border-t border-line pt-6">
          {before ? <Link to={`/world/${before.id}`} viewTransition className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:decoration-ink">Previous:&nbsp;<Es>{before.name.es}</Es></Link> : <span />}
          {after && <Link to={`/world/${after.id}`} viewTransition className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:decoration-ink">Next:&nbsp;<Es>{after.name.es}</Es></Link>}
        </nav>
      </div>
    </div>
  );
}

function Contents({ c }: { c: Country }) {
  const src = (es: string) => clipUrl(WORLD, c.voice, es);
  const own = c.voice.startsWith('es');
  return (
    <>
      <Part id="words" title="Words you’ll hear" intro={own ? 'Read by a voice from Spain.' : c.id === 'mexico' ? 'Read by a Mexican voice.' : 'You’ll hear the words, but not the accent: these recordings use a Mexican voice.'}>
        <ul className="border-t border-line">
          {c.words.map((w) => (
            <li key={w.es} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-line py-4">
              <PlayButton src={src(w.es)} text={w.es} />
              <div>
                <p className="leading-snug"><Es className="text-title! font-bold">{w.es}</Es><span className="block">{w.en}</span></p>
                {w.note && <p className="mt-1 max-w-prose text-soft">{w.note}</p>}
                <div className="mt-3"><Line src={src(w.example.es)} es={w.example.es} en={w.example.en} /></div>
              </div>
            </li>
          ))}
        </ul>
      </Part>
      <Part id="sounds" title="How it sounds" intro={own ? 'The recordings here have the accent.' : 'The recordings show the usual sound. The last column says what to listen for.'}>
        {c.sounds.map((s) => (
          <div key={s.title} className="mb-8 last:mb-0">
            <h3 className="text-lead font-semibold">{s.title}</h3>
            <p className="mt-1 max-w-prose">{s.text}</p>
            {s.heard.length > 0 && (
              <table className="mt-4 text-left">
                <thead><tr className="border-b border-soft"><td /><th scope="col" className="py-2 pr-6 font-semibold">Written</th><th scope="col" className="py-2 pr-6 font-semibold max-sm:hidden">{own ? 'In Latin America' : 'Usually'}</th><th scope="col" className="py-2 font-semibold">Here</th></tr></thead>
                <tbody>
                  {s.heard.map((h) => (
                    <tr key={h.es} className="border-b border-line">
                      <td className="py-1.5 pr-3"><PlayButton src={src(h.es)} text={h.es} /></td>
                      <th scope="row" className="py-1.5 pr-6 font-normal"><Es>{h.es}</Es><span className="block font-ipa text-soft sm:hidden">{h.usual}</span></th>
                      <td className="py-1.5 pr-6 font-ipa text-soft max-sm:hidden">{h.usual}</td>
                      <td className="py-1.5 font-ipa font-semibold">{h.here}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </Part>
      <Part id="culture" title="Worth knowing">
        <dl className="space-y-5">{c.culture.map((n) => <div key={n.title}><dt className="text-lead font-semibold">{n.title}</dt><dd className="mt-1 max-w-prose">{n.text}</dd></div>)}</dl>
      </Part>
      <Part id="challenge" title="Would you manage?" intro="Points are for your first answer. You can always try again.">
        <Questions list={c.challenge} praise="You could find your way around here." retry="Read the page again, then have another go." save={(key, right, given) => saveExplored(`place:${key}`, planOf(c.day), right, given)} />
      </Part>
    </>
  );
}
