import { useRef, useState, type ReactNode } from 'react';

/** Rounds up to a number that reads well on an axis, and splits evenly in two. */
export function niceTop(max: number): number {
  if (max <= 2) return 2;
  const size = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 6, 8, 10].map((n) => n * size).find((n) => n >= max)!;
}

const shortDate = (date: string) => new Date(`${date}T12:00`).toLocaleDateString('en', { day: 'numeric', month: 'short' });

/** Axes, a readout that follows the pointer or the arrow keys, and the same numbers as a table. */
function Plot({ label, dates, xs, top, unit, columns, children, wide }: {
  label: string; dates: string[]; /** Where each date sits, from 0 to 1. */ xs: number[]; top: number; unit: string;
  columns: { name: string; values: number[]; key: string }[]; children: (at: number | undefined) => ReactNode; wide: boolean;
}) {
  const [at, setAt] = useState<number>();
  /** The arrow keys chose what is shown, so a resting mouse has no say in it. */
  const byKey = useRef(false);
  const nearest = (x: number) => xs.reduce((best, p, i) => (Math.abs(p - x) < Math.abs(xs[best]! - x) ? i : best), 0);
  const x = at === undefined ? 0 : xs[at]!;
  return (
    <figure>
      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <div aria-hidden="true" className="flex h-52 flex-col justify-between text-right text-small text-soft tabular-nums">
          {[top, top / 2, 0].map((t) => <span key={t} className="-my-[0.7em]">{t}</span>)}
        </div>
        <div
          role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each date.`} className="relative h-52 touch-pan-y"
          onPointerMove={(e) => { if (byKey.current && !e.movementX && !e.movementY) return; byKey.current = false; const box = e.currentTarget.getBoundingClientRect(); setAt(nearest((e.clientX - box.left) / box.width)); }}
          // Scrolling can slide the chart out from under a resting mouse. That must not wipe what the keyboard is showing.
          onPointerLeave={() => { if (!byKey.current) setAt(undefined); }} onBlur={() => { byKey.current = false; setAt(undefined); }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { byKey.current = true; setAt(dates.length - 1); } }}
          onKeyDown={(e) => {
            const last = dates.length - 1, now = at ?? last + 1;
            const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: last }[e.key];
            if (to === undefined) return;
            e.preventDefault();
            byKey.current = true;
            setAt(Math.min(last, Math.max(0, to)));
          }}
        >
          {[0, 50, 100].map((y) => <div key={y} className="absolute inset-x-0 h-px bg-line" style={{ top: `${y}%` }} />)}
          {!wide && at !== undefined && <div className="absolute inset-y-0 w-px bg-soft" style={{ left: `${x * 100}%` }} />}
          {children(at)}
          <div role="status" className="pointer-events-none">
            {at !== undefined && (
              <div className="absolute bottom-full z-10 mb-2 w-max rounded-control border border-line bg-raised px-3 py-2 text-small" style={x > 0.5 ? { right: `${(1 - x) * 100}%` } : { left: `${x * 100}%` }}>
                <p className="text-soft">{shortDate(dates[at]!)}</p>
                {columns.map((c) => <p key={c.name} className="flex items-center gap-2"><span aria-hidden="true" className={`h-0.5 w-4 ${c.key}`} /><strong className="font-semibold">{c.values[at]}</strong> {columns.length > 1 ? c.name : unit}</p>)}
              </div>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="col-start-2 mt-2 flex justify-between text-small text-soft"><span>{shortDate(dates[0]!)}</span><span>{shortDate(dates.at(-1)!)}</span></div>
      </div>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-soft underline underline-offset-4">Show as a table</summary>
        <div className="max-h-72 overflow-y-auto" tabIndex={0} role="group" aria-label={`${label}, as a table`}>
          <table className="w-full max-w-md text-left tabular-nums">
            <thead><tr className="border-b border-soft"><th scope="col" className="py-1.5 pr-4 font-semibold">Date</th>{columns.map((c) => <th key={c.name} scope="col" className="py-1.5 pr-4 font-semibold">{c.name}</th>)}</tr></thead>
            <tbody>{dates.map((d, i) => <tr key={d} className="border-b border-line"><th scope="row" className="py-1.5 pr-4 font-normal">{shortDate(d)}</th>{columns.map((c) => <td key={c.name} className="py-1.5 pr-4">{c.values[i]}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/** Two running totals on one axis. `main` is the point, drawn as a filled area. `context` is a plain grey line. */
export function GrowthChart({ label, dates, main, context }: { label: string; dates: string[]; main: { name: string; values: number[] }; context: { name: string; values: number[] } }) {
  const times = dates.map((d) => +new Date(`${d}T12:00`));
  const from = times[0]!, span = times.at(-1)! - from;
  const xs = times.map((t) => (span ? (t - from) / span : 1));
  const top = niceTop(Math.max(...context.values, ...main.values));
  const y = (v: number) => 100 - (v / top) * 100;
  // Totals only change on days you study, so they hold level in between.
  const path = (values: number[]) => values.map((v, i) => `${i ? `H${xs[i]! * 100}V` : `M${xs[0]! * 100} `}${y(v)}`).join('');
  return (
    <div>
      <ul className="mb-7 flex flex-wrap gap-x-6 gap-y-1">
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-5 border-t-2 border-accent bg-accent/25" />{main.name}</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-5 bg-soft" />{context.name}</li>
      </ul>
      <Plot label={label} dates={dates} xs={xs} top={top} unit="words" wide={false} columns={[{ ...main, key: 'bg-accent' }, { ...context, key: 'bg-soft' }]}>
        {(at) => (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
              <path d={`${path(main.values)}V100H${xs[0]! * 100}Z`} fill="var(--accent)" opacity={0.22} />
              <path d={path(context.values)} fill="none" stroke="var(--soft)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d={path(main.values)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {[context, main].map((s, i) => { const p = at ?? dates.length - 1; return <span key={s.name} aria-hidden="true" className={`absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-ground ${i ? 'bg-accent' : 'bg-soft'}`} style={{ left: `${xs[p]! * 100}%`, top: `${y(s.values[p]!)}%` }} />; })}
          </>
        )}
      </Plot>
    </div>
  );
}

/** One column for each date. */
export function ColumnChart({ label, dates, values, unit, name }: { label: string; dates: string[]; values: number[]; unit: string; name: string }) {
  const top = niceTop(Math.max(...values));
  return (
    <Plot label={label} dates={dates} xs={dates.map((_, i) => (i + 0.5) / dates.length)} top={top} unit={unit} wide columns={[{ name, values, key: 'bg-accent' }]}>
      {(at) => (
        <div aria-hidden="true" className="absolute inset-0 flex items-end">
          {values.map((v, i) => (
            <div key={dates[i]} className={`flex h-full flex-1 items-end justify-center px-px ${i === at ? 'bg-raised' : ''}`}>
              {v > 0 && <div className="w-full max-w-6 rounded-t-[4px] bg-accent" style={{ height: `max(3px, ${(v / top) * 100}%)` }} />}
            </div>
          ))}
        </div>
      )}
    </Plot>
  );
}
