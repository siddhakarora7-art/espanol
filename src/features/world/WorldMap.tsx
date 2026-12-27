import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { phaseOf } from '../../content/phases.ts';
import { slices } from '../../design/tilde.ts';
import { COURSE_DAYS } from '../../engine/course.ts';
import type { Country } from '../../world/country.ts';
import data from '../../world/drawn/map.json';

const { width: WIDTH, height: HEIGHT, around } = data;
const drawn = data.countries as unknown as Record<string, { d: string; at: [number, number]; middle: [number, number]; size: number; alone: string }>;
export const outline = (id: string) => drawn[id]!.alone;

/** The parts of the map you can look at more closely: left, top and width. */
const VIEWS = [
  { id: 'all', name: 'Everywhere', box: [0, 0, WIDTH] },
  { id: 'central', name: 'Central America', box: [330, 247, 118] },
  { id: 'caribbean', name: 'The Caribbean', box: [398, 158, 140] },
  { id: 'south', name: 'South America', box: [175, 283, 818] },
  { id: 'atlantic', name: 'Spain and Africa', box: [650, 0, 560] },
] as const;
type View = (typeof VIEWS)[number]['id'];

/** Where a name sits, so that neighbours don't cover each other. */
const LEFT = new Set(['chile', 'ecuador', 'guatemala', 'el-salvador', 'costa-rica']);
/** Names that sit away from the middle of their country, to leave room for a neighbour's. */
const MOVED: Record<string, [number, number]> = { argentina: [530, 800] };
/** These have a view of their own. Seen from South America they would only crowd its edge. */
const CENTRAL = new Set(['guatemala', 'honduras', 'el-salvador', 'nicaragua', 'costa-rica', 'panama']);
const SMALL = 60;

export interface Stop { country: Country; open: boolean; right: number }

export function WorldMap({ stops, done }: { stops: Stop[]; done: ReadonlySet<number> }) {
  const [view, setView] = useState<View>('all');
  const [over, setOver] = useState<string>();
  const [wide, setWide] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const go = useNavigate();
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWide(entry!.contentRect.width));
    watch.observe(frame.current!);
    return () => watch.disconnect();
  }, []);

  const [x, y, w] = VIEWS.find((v) => v.id === view)!.box;
  const scale = WIDTH / w;
  const pixels = (wide / WIDTH) * scale;
  const place = ([px, py]: [number, number]) => ({ left: `${((px - x) / w) * 100}%`, top: `${((py - y) / (w * (HEIGHT / WIDTH))) * 100}%` });
  const inside = ([px, py]: [number, number]) => px > x + w * 0.02 && px < x + w * 0.98 && py > y && py < y + w * (HEIGHT / WIDTH) * 0.97;
  const days = useMemo(() => slices(COURSE_DAYS, 0.0006), []);
  const shown = stops.find((s) => s.country.id === over);

  return (
    <div className="relative">
      <div role="group" aria-label="Part of the map" className="column safe-x flex gap-x-1 overflow-x-auto py-2">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className={`min-h-11 shrink-0 px-3 first:-ml-3 ${view === v.id ? 'font-semibold text-accent underline decoration-2 underline-offset-8' : 'text-soft hover:text-ink'}`}>{v.name}</button>
        ))}
      </div>
      <div className="overflow-hidden bg-raised">
        <div ref={frame} className="relative mx-auto aspect-4/3 w-full max-w-[calc(82svh*4/3)] [overflow:clip] sm:overflow-visible">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <g className="origin-top-left transition-transform duration-500 ease-in-out" style={{ transform: `scale(${scale}) translate(${-x}px, ${-y}px)` }}>
              <path d={around} fill="var(--line)" opacity="0.55" />
              {stops.map(({ country: c, open }) => (
                <path
                  key={c.id} data-phase={phaseOf(c.day)} d={drawn[c.id]!.d} fillRule="evenodd" vectorEffect="non-scaling-stroke"
                  className={`cursor-pointer transition-[fill-opacity] ${open ? 'fill-swatch' : 'fill-swatch/25'} ${over === c.id ? 'stroke-ink stroke-2' : 'stroke-raised stroke-1'}`}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(c.id); }} onPointerLeave={() => setOver(undefined)}
                  onClick={() => void go(`/world/${c.id}`, { viewTransition: true })}
                />
              ))}
              {/* The whole course, laid across the Atlantic from Mexico City to Madrid. */}
              <g transform="translate(330 214) rotate(-16.5) scale(.565)" className="pointer-events-none">
                {days.map((d, i) => <path key={i} data-phase={phaseOf(i + 1)} d={d} className="fill-swatch" opacity={done.has(i + 1) ? 1 : 0.38} transform="translate(0 -125)" />)}
              </g>
            </g>
          </svg>
          {/* Names and markers are ordinary links on top of the drawing, so they stay the same size at every scale. */}
          {wide > 0 && stops.map(({ country: c, open }) => {
            const { size } = drawn[c.id]!, middle = MOVED[c.id] ?? drawn[c.id]!.middle;
            const dot = size * pixels < SMALL;
            if (!inside(middle) || (dot && view === 'all') || (view === 'south' && CENTRAL.has(c.id))) return null;
            const left = LEFT.has(c.id);
            return (
              <Link
                key={c.id} to={`/world/${c.id}`} viewTransition lang="es" style={place(middle)}
                onFocus={() => setOver(c.id)} onBlur={() => setOver(undefined)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(c.id); }} onPointerLeave={() => setOver(undefined)}
                className={`es absolute flex min-h-6 min-w-6 -translate-y-1/2 items-center gap-1 leading-none font-bold whitespace-nowrap ${dot ? (left ? '-translate-x-[calc(100%-0.75rem)] flex-row-reverse' : '-translate-x-3') : left ? '-translate-x-full pr-1' : '-translate-x-1/2'}`}
              >
                {dot && <span className="grid size-6 shrink-0 place-items-center"><span className="size-2.5 rounded-full bg-ink" /></span>}
                <span className="rounded-[2px] bg-ground/75 px-1 py-0.5 text-ink">{c.name.es}</span>
                <span className="sr-only">{open ? '' : `, opens with Day ${c.day}`}</span>
              </Link>
            );
          })}
        </div>
      </div>
      {shown && (
        <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-[max(1.25rem,env(safe-area-inset-left))] hidden max-w-xs border border-ink/15 bg-ground/70 px-4 py-3 backdrop-blur-md md:block">
          <p className="es text-lead! font-bold">{shown.country.name.es}</p>
          <p className="text-soft">{shown.country.capital}</p>
          <p className="mt-1">{state(shown)}</p>
        </div>
      )}
    </div>
  );
}

export const state = ({ country: c, open, right }: Stop) =>
  right >= c.challenge.length ? 'Every question right' : right ? `${right} of ${c.challenge.length} questions right` : open ? 'Open' : `Opens with Day ${c.day}`;
