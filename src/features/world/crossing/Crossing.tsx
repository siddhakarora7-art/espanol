import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ButtonLink } from '../../../design/controls.tsx';
import { Es } from '../../../design/Text.tsx';
import { Icon } from '../../../design/Icon.tsx';
import map from '../../../world/drawn/map.json';
import { cross, type Crossing as Flight } from './scene.ts';
import type { CrossingStop } from './stops.ts';

/** The flight itself, drawn over the sky that is already there. Scrolling moves it. */
export default function Crossing({ stops, reached, onFail, onSlow }: { stops: readonly CrossingStop[]; reached: (day: number) => boolean; onFail: () => void; onSlow: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const flight = useRef<Flight>(undefined);
  const [front, setFront] = useState(-1);
  const [shown, setShown] = useState(false);
  const go = useNavigate();
  /** Where the flight begins on the page, and how far it goes. */
  const course = () => { const el = holder.current?.closest<HTMLElement>('[data-crossing]'); return el && { from: el.offsetTop, length: el.offsetHeight - innerHeight }; };
  const to = (i: number) => { const c = course(); if (c) scrollTo({ top: c.from + c.length * (0.075 + (0.86 * i) / (stops.length - 1)), behavior: 'smooth' }); };

  useEffect(() => {
    let live = true, inView = true;
    const canvas = document.createElement('canvas');
    canvas.className = 'block size-full';
    holder.current!.append(canvas);
    const follow = () => { const c = course(); if (c) flight.current?.scroll(Math.min(1, Math.max(0, (scrollY - c.from) / c.length))); };
    const wake = () => flight.current?.run(inView && document.visibilityState === 'visible');
    const watch = new IntersectionObserver(([entry]) => { inView = entry!.isIntersecting; wake(); });
    const size = new ResizeObserver(() => flight.current?.resize());
    const lost = (e: Event) => { e.preventDefault(); if (live) onFail(); };
    canvas.addEventListener('webglcontextlost', lost);
    cross(canvas, stops, map.countries as unknown as Record<string, { alone: string }>, (i) => { if (live) setFront(i); }, () => { if (live) onSlow(); }).then((made) => {
      if (!live) { made.dispose(); return; }
      flight.current = made;
      follow();
      wake();
      setShown(true);
    }, (e: unknown) => { console.warn('The flight could not start.', e); if (live) onFail(); });
    watch.observe(holder.current!);
    size.observe(holder.current!);
    addEventListener('scroll', follow, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      live = false;
      watch.disconnect();
      size.disconnect();
      removeEventListener('scroll', follow);
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', lost);
      flight.current?.dispose();
      flight.current = undefined;
      canvas.remove();
    };
  }, []);

  const pick = (e: React.MouseEvent) => {
    const box = holder.current!.getBoundingClientRect();
    const i = flight.current?.hit(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    if (i === undefined) return;
    if (i === front) void go(stops[i]!.to, { viewTransition: true });
    else to(i);
  };
  const stop = stops[front];
  return (
    <>
      <div ref={holder} aria-hidden="true" onClick={pick} className={`absolute inset-0 cursor-pointer transition-opacity duration-1000 ${shown ? '' : 'opacity-0'}`} />
      {stop && (
        <section aria-label="In front of you" className="pointer-events-none absolute inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[1] flex justify-center px-3 text-[#fff] md:top-0 md:right-[max(2rem,calc(50vw-40rem))] md:bottom-0 md:left-auto md:items-center md:px-0">
          <div key={stop.id} className="focus-in glass-deep pointer-events-auto w-full max-w-md rounded-card px-5 py-4 md:w-88 md:p-6">
            <h2 className="flex flex-wrap items-baseline justify-between gap-x-4 md:block"><span className="text-title leading-none font-bold tracking-[-0.045em] md:text-[2.4rem]">{stop.en}</span>{stop.es !== stop.en && <Es className="text-lead! leading-none italic md:mt-1 md:block md:text-[2.1rem]!">{stop.es}</Es>}</h2>
            <p className="mt-3 leading-snug max-md:hidden">{stop.about}</p>
            <div className="mt-4 flex items-center gap-2.5 md:mt-5">
              <ButtonLink to={stop.to} look="field">{reached(stop.day) ? 'Go in' : 'Look inside'}</ButtonLink>
              <p className="mr-auto text-small leading-tight md:hidden">{reached(stop.day) ? 'Open' : `Day ${stop.day}`}</p>
              <button type="button" disabled={front === 0} onClick={() => to(front - 1)} className="springy grid size-12 place-items-center rounded-full bg-[#fff]/16 hover:bg-[#fff]/28 disabled:opacity-40"><Icon name="open" className="size-5 rotate-180" /><span className="sr-only">Previous window</span></button>
              <button type="button" disabled={front === stops.length - 1} onClick={() => to(front + 1)} className="springy grid size-12 place-items-center rounded-full bg-[#fff]/16 hover:bg-[#fff]/28 disabled:opacity-40"><Icon name="open" className="size-5" /><span className="sr-only">Next window</span></button>
            </div>
            <p className="mt-4 text-small max-md:hidden">{reached(stop.day) ? `Open since Day ${stop.day}` : `Opens with Day ${stop.day}`}</p>
          </div>
        </section>
      )}
    </>
  );
}
