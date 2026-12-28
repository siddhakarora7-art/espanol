import { motion, useScroll, useTransform } from 'motion/react-sync';
import { Component, lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useCalm, useCourse, useStillness } from '../../app/hooks.ts';
import { useJourney } from '../../app/world.ts';
import { phaseOf } from '../../content/phases.ts';
import { Button } from '../../design/controls.tsx';
import { Focus, Sheet, Sky, Words } from '../../design/Sky.tsx';
import { Es, fit, PageHeading } from '../../design/Text.tsx';
import { COURSE_DAYS } from '../../engine/course.ts';
import { pace } from '../../services/pace.ts';
import { stopsOf } from './crossing/stops.ts';
import { outline, state, WorldMap, type Stop } from './WorldMap.tsx';

const Section = ({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="column safe-x pt-20">
    <Focus>
      <h2 id={id} className="h-big">{title}</h2>
      <p className="mt-2 mb-7 max-w-prose text-lead text-soft">{intro}</p>
      {children}
    </Focus>
  </section>
);

/** The title drifts up and out of focus as the letters rise. */
function Leaving({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [40, 420], [1, 0]), y = useTransform(scrollY, [0, 420], [0, -110]), filter = useTransform(scrollY, [40, 420], ['blur(0px)', 'blur(18px)']);
  const pointerEvents = useTransform(scrollY, (v) => (v > 300 ? 'none' : 'auto'));
  const visibility = useTransform(scrollY, (v) => (v > 430 ? 'hidden' : 'visible'));
  return <motion.div className="absolute inset-0 z-[2]" style={{ opacity, y, filter, pointerEvents, visibility }}>{children}</motion.div>;
}

const Flight = lazy(() => import('./crossing/Crossing.tsx'));

/** If the flight can't be drawn, the sky and everything below it are still there. */
class Grounded extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch() { this.props.onFail(); }
  override render() { return this.state.failed ? null : this.props.children; }
}

export function World() {
  const { done, next, reached } = useCourse();
  const found = useJourney();
  const still = useStillness();
  const calm = useCalm();
  const [failed, setFailed] = useState(false);
  /** You asked for the flight even though this device draws it slowly. */
  const [anyway, setAnyway] = useState(false);
  const flies = (!still || (calm && anyway)) && !failed;
  const phase = phaseOf(next ?? COURSE_DAYS);
  const windows = useMemo(() => (found ? stopsOf(found.world) : []), [found?.world]);
  const title = (
    <div className={`safe-x flex h-full flex-col bg-[radial-gradient(58%_50%_at_50%_44%,rgb(8_18_76/.7),transparent)] items-center justify-center text-center ${flies ? 'pb-[22svh]' : 'py-28'}`}>
      <div className="@container w-full max-w-6xl" style={fit('Veintiún lugares')}>
        <p className="voices voice-en"><Words text="Twenty-one places." /></p>
        <PageHeading title="World" className="voices"><span className="sr-only">World. </span><span lang="es" className="voice-es focus-in inline-block" style={{ animationDelay: '260ms' }}>Una lengua.</span></PageHeading>
      </div>
      <p className="focus-in mt-6 max-w-xl text-lead [text-shadow:0_1px_16px_rgb(8_18_48/.6)]" style={{ animationDelay: '460ms' }}>One language, spoken a little differently in each. Fly from Mexico City to Madrid, and go in wherever you like.</p>
      <div className="focus-in mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: '580ms' }}>
        <a href="#map" onClick={(e) => { e.preventDefault(); document.getElementById('map')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }} className="glass-deep springy inline-flex min-h-12 items-center rounded-full px-6 font-semibold text-[#fff]">{flies ? 'Skip to the map' : 'See the map'}</a>
        {calm && !anyway && !failed && <Button look="glass" onClick={() => setAnyway(true)}>Fly there</Button>}
      </div>
    </div>
  );
  if (!found) return <Sky phase={phase} clouds className="h-dvh">{title}</Sky>;
  const { world, journey } = found;
  const stops: Stop[] = world.countries.map((country) => ({ country, open: reached(country.day), right: journey.explored.get(country.id) ?? 0 }));
  return (
    <div>
      {flies ? (
        <div data-crossing style={{ height: `${windows.length * 78 + 140}svh` }}>
          <div data-field data-sky={windows[0]!.phase} className="sticky top-0 h-dvh overflow-hidden" style={{ viewTransitionName: 'field' }}>
            <img src={`${import.meta.env.BASE_URL}skies/sky-${windows[0]!.phase}.webp`} alt="" className="absolute inset-0 size-full object-cover" />
            <Grounded onFail={() => setFailed(true)}><Suspense fallback={null}><Flight stops={windows} reached={reached} onFail={() => setFailed(true)} onSlow={() => { if (!anyway) pace.tooSlow(); }} /></Suspense></Grounded>
            <Leaving>{title}</Leaving>
          </div>
        </div>
      ) : <Sky phase={phase} clouds className="min-h-[70dvh]">{title}</Sky>}
      <Sheet className="pt-4 pb-32 md:pb-20">
      <div id="map" className="column safe-x scroll-mt-20 pt-12">
        <h2 className="h-big">The whole map</h2>
        <p className="mt-2 max-w-prose text-soft">The line across the Atlantic is your {COURSE_DAYS} days. {done.size ? `${done.size} ${done.size === 1 ? 'is' : 'are'} done.` : 'It fills in as you finish them.'}</p>
      </div>
      <div className="mt-4"><WorldMap stops={stops} done={done} /></div>

      <Section id="countries" title="Countries" intro="One opens at every checkpoint. If you’re curious, you can go early.">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stops.map((stop) => (
            <li key={stop.country.id} data-phase={phaseOf(stop.country.day)} className="">
              <Link to={`/world/${stop.country.id}`} viewTransition className="tile flex min-h-24 items-center gap-4 px-5 py-3.5">
                <svg viewBox="0 0 400 400" aria-hidden="true" className={`size-14 shrink-0 text-swatch ${stop.open ? '' : 'opacity-40'}`}><path d={outline(stop.country.id)} fillRule="evenodd" fill="currentColor" /></svg>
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
                  <img src={`${import.meta.env.BASE_URL}scenes/${s.id}.webp`} alt="" width="1200" height="750" loading="lazy" className={`aspect-8/5 w-full rounded-card object-cover shadow-[0_24px_44px_-28px_rgb(10_20_50/.6)] transition-[opacity,transform] duration-700 ease-(--ease-glide) group-hover:-translate-y-1 ${open ? '' : 'opacity-45 group-hover:opacity-80'}`} />
                  <span className="mt-3 block text-lead leading-snug underline decoration-line underline-offset-4 group-hover:decoration-ink"><Es className="font-bold">{s.title.es}</Es></span>
                  <span className="text-soft">{s.title.en}. {right >= s.tasks.length ? 'Everything found' : right ? `${right} of ${s.tasks.length} found` : open ? 'Open' : `Opens with Day ${s.day}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="talks" title="Conversations" intro="Ten situations. What you say changes how they go and how they end.">
        <ul className="rows">
          {world.talks.map((t) => {
            const endings = Object.values(t.endings), seen = journey.endings.get(t.id)?.size ?? 0;
            return (
              <li key={t.id} data-phase={phaseOf(t.day)} className="">
                <Link to={`/talk/${t.id}`} viewTransition className="grid gap-x-8 gap-y-1 py-4 transition-[padding] duration-300 hover:sm:pl-2 sm:grid-cols-[1fr_14rem] sm:items-center">
                  <span className="leading-snug"><span className="text-lead"><Es className="font-bold">{t.title.es}</Es></span><span className="block">{t.title.en}. <span className="text-soft">{t.setting}</span></span></span>
                  <span className="text-soft sm:text-right">{seen ? `${seen} of ${endings.length} endings found` : reached(t.day) ? `Open, with ${endings.length} endings` : `Opens with Day ${t.day}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="cards" title="Word cards" intro="Every word you still know after a week becomes yours to keep.">
        <Link to="/world/cards" viewTransition className="tile inline-flex min-h-16 items-center px-7 text-lead font-semibold">{journey.collected.size} collected. See your cards</Link>
      </Section>
      </Sheet>
    </div>
  );
}
