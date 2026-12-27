import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import type { LessonProgress } from '../engine/course.ts';
import { db } from '../services/db.ts';
import type { Journey, Lived } from '../world/journey.ts';

type World = typeof import('../world/all.ts');
let world: World | undefined;
const load = () => import('../world/all.ts').then((loaded) => (world = loaded));

/** The conversations, countries and places, loaded the first time a page needs them. */
export function useWorld(): World | undefined {
  const [ready, setReady] = useState(world);
  useEffect(() => {
    let live = true;
    // Without it, the pages simply leave out what they can't show.
    if (!ready) load().then((w) => { if (live) setReady(w); }, () => {});
    return () => { live = false; };
  }, [ready]);
  return ready;
}

export interface Life extends Lived { progress: LessonProgress[] }

const EMPTY: Life = { attempts: [], cards: [], assessments: [], spoken: [], writings: [], talks: [], progress: [] };

/** Everything you've done, kept up to date. Undefined only while loading. */
export function useLife(): Life | undefined {
  return useLiveQuery(async () => {
    try {
      const [attempts, cards, assessments, spoken, writings, talks, progress] = await Promise.all([
        db.attempts.toArray(), db.cards.toArray(), db.assessments.toArray(), db.spoken.toArray(), db.writings.toArray(), db.talks.toArray(), db.lessonProgress.toArray()]);
      return { attempts, cards, assessments, spoken, writings, talks, progress };
    } catch { return EMPTY; }
  });
}

/** Your experience, cards and badges. */
export function useJourney(): { world: World; life: Life; journey: Journey } | undefined {
  const w = useWorld();
  const life = useLife();
  return useMemo(() => (w && life ? { world: w, life, journey: w.journeyOf(life) } : undefined), [w, life]);
}
