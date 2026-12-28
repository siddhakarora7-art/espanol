import { useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { useJourney } from '../../app/world.ts';
import { Icon } from '../../design/Icon.tsx';
import { dateKey } from '../../engine/dates.ts';
import { isDue } from '../../engine/memory.ts';
import type { Summary } from '../../engine/summary.ts';
import { isWritten } from '../../services/lessons.ts';

const KEY = 'espanol.ideas';

function kept(date: string): string[] | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { date: string; ids: string[] } | null;
    return saved?.date === date && Array.isArray(saved.ids) ? saved.ids : undefined;
  } catch { return undefined; }
}

/** Up to three things worth doing today. They stay the same until midnight, then make room for others without a word. */
export function Ideas({ summary }: { summary: Summary }) {
  const found = useJourney();
  const now = Date.now(), date = dateKey(now);
  const ready = found !== undefined;
  const ids = useMemo(() => {
    if (!found) return [];
    return kept(date) ?? found.world.chooseMissions({ summary, journey: found.journey, due: found.life.cards.filter((c) => isDue(c, now)).length, progress: found.life.progress, isWritten, now });
  }, [ready, date]);
  useEffect(() => {
    if (!ids.length) return;
    try { localStorage.setItem(KEY, JSON.stringify({ date, ids })); } catch { /* Then they may differ after a reload. */ }
  }, [ids, date]);
  if (!found) return null;
  const list = ids.flatMap((id) => found.world.describeMission(id, found.life, found.life.progress, now) ?? []);
  if (!list.length) return null;
  return (
    <section aria-labelledby="ideas" className="column safe-x grid gap-x-16 gap-y-5 pt-16 lg:grid-cols-[5fr_6fr]">
      <div>
        <h2 id="ideas" className="text-head font-bold tracking-[-0.045em]">Ideas for today</h2>
        <p className="mt-2 max-w-prose text-soft">Chosen from what you need most. Do any of them, or none: tomorrow there’ll be others.</p>
      </div>
      <ul className="overflow-hidden rounded-card bg-raised px-5 sm:px-6">
        {list.map((m) => {
          const done = m.have >= m.of;
          return (
            <li key={m.id} className="border-b border-line/60 last:border-b-0">
              <Link to={m.to} viewTransition className="group flex min-h-16 items-center gap-4 py-2">
                <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full ${done ? 'bg-accent text-ground' : 'border-2 border-soft'}`}>{done && <Icon name="done" className="size-5" />}</span>
                <span className="flex-1 font-semibold transition-transform duration-300 ease-(--ease-glide) group-hover:translate-x-1">{m.text}</span>
                <span className="shrink-0 text-soft tabular-nums">{done ? 'Done' : m.of > 1 ? `${m.have} of ${m.of}` : ''}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
