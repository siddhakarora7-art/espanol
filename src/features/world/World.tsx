import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useCourse } from '../../app/hooks.ts';
import { useJourney } from '../../app/world.ts';
import { phaseOf } from '../../content/phases.ts';
import { Es, PageHeading } from '../../design/Text.tsx';
import { COURSE_DAYS } from '../../engine/course.ts';
import { state, WorldMap, type Stop } from './WorldMap.tsx';

const Section = ({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="column safe-x pt-14">
    <h2 id={id} className="text-title wide font-semibold">{title}</h2>
    <p className="mt-2 mb-6 max-w-prose text-soft">{intro}</p>
    {children}
  </section>
);

export function World() {
  const { done, reached } = useCourse();
  const found = useJourney();
  if (!found) return <div className="column safe-x pt-12"><PageHeading title="World" className="text-head wide font-bold">World</PageHeading><p className="mt-4 text-soft">Unfolding the map</p></div>;
  const { world, journey } = found;
  const stops: Stop[] = world.countries.map((country) => ({ country, open: reached(country.day), right: journey.explored.get(country.id) ?? 0 }));
  return (
    <div className="pb-16">
      <div className="column safe-x pt-12">
        <PageHeading title="World" className="text-head wide font-bold">World</PageHeading>
        <p className="mt-3 max-w-prose text-lead">Twenty-one places speak the language you’re learning, each in its own way. Pick one to hear how.</p>
        <p className="mt-2 max-w-prose text-soft">The line across the Atlantic is your {COURSE_DAYS} days. {done.size ? `${done.size} ${done.size === 1 ? 'is' : 'are'} done.` : 'It fills in as you finish them.'}</p>
      </div>
      <div className="mt-4"><WorldMap stops={stops} done={done} /></div>

      <Section id="countries" title="Countries" intro="One opens at every checkpoint. If you’re curious, you can go early.">
        <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {stops.map((stop) => (
            <li key={stop.country.id} data-phase={phaseOf(stop.country.day)} className="border-b border-line">
              <Link to={`/world/${stop.country.id}`} viewTransition className="flex min-h-16 items-center gap-4 py-2.5 hover:bg-raised">
                <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-[2px] ${stop.open ? 'bg-swatch' : 'border-2 border-swatch'}`} />
                <span className="leading-snug"><Es className="font-bold">{stop.country.name.es}</Es><span className="block text-small text-soft">{state(stop)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="places" title="Places" intro="Look around, find what people ask for, then talk to someone there.">
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
          {world.scenes.map((s, i) => {
            const open = reached(s.day), right = journey.explored.get(s.id) ?? 0;
            return (
              <li key={s.id} className={i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}>
                <Link to={`/place/${s.id}`} viewTransition className="group block">
                  <img src={`${import.meta.env.BASE_URL}scenes/${s.id}.webp`} alt="" width="1200" height="750" loading="lazy" className={`aspect-8/5 w-full rounded-control object-cover transition-opacity ${open ? '' : 'opacity-45 group-hover:opacity-80'}`} />
                  <span className="mt-3 block text-lead leading-snug underline decoration-line underline-offset-4 group-hover:decoration-ink"><Es className="font-bold">{s.title.es}</Es></span>
                  <span className="text-soft">{s.title.en}. {right >= s.tasks.length ? 'Everything found' : right ? `${right} of ${s.tasks.length} found` : open ? 'Open' : `Opens with Day ${s.day}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="talks" title="Conversations" intro="Ten situations. What you say changes how they go and how they end.">
        <ul className="border-t border-line">
          {world.talks.map((t) => {
            const endings = Object.values(t.endings), seen = journey.endings.get(t.id)?.size ?? 0;
            return (
              <li key={t.id} data-phase={phaseOf(t.day)} className="border-b border-line">
                <Link to={`/talk/${t.id}`} viewTransition className="grid gap-x-8 gap-y-1 py-4 hover:bg-raised sm:grid-cols-[1fr_14rem] sm:items-center">
                  <span className="leading-snug"><span className="text-lead"><Es className="font-bold">{t.title.es}</Es></span><span className="block">{t.title.en}. <span className="text-soft">{t.setting}</span></span></span>
                  <span className="text-soft sm:text-right">{seen ? `${seen} of ${endings.length} endings found` : reached(t.day) ? `Open, with ${endings.length} endings` : `Opens with Day ${t.day}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="cards" title="Word cards" intro="Every word you still know after a week becomes yours to keep.">
        <Link to="/world/cards" viewTransition className="inline-flex min-h-11 items-center text-lead underline decoration-line underline-offset-6 hover:decoration-ink">{journey.collected.size} collected. See your cards</Link>
      </Section>
    </div>
  );
}
