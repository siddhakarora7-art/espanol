import { useLiveQuery } from 'dexie-react-hooks';
import { useReducedMotion } from 'motion/react';
import { useEffect, useSyncExternalStore } from 'react';
import { doneDays, nextDay } from '../engine/course.ts';
import { audio } from '../services/audio.ts';
import { db } from '../services/db.ts';
import { preferences } from '../services/preferences.ts';

export const usePreferences = () => useSyncExternalStore(preferences.subscribe, preferences.get);
export const usePlayback = () => useSyncExternalStore(audio.subscribe, audio.get);

/** True when the device or the app's own setting asks for no movement. */
export function useStillness() {
  const device = useReducedMotion();
  return usePreferences().motion === 'reduce' || device === true;
}

const NOTHING: ReadonlySet<number> = new Set();

/** Saved progress, kept up to date. `failed` means this browser will not let the app save. */
export function useCourse() {
  const saved = useLiveQuery(async () => {
    try {
      return { status: 'ready' as const, done: doneDays(await db.lessonProgress.toArray()), begun: (await db.lessonProgress.count()) > 0 };
    } catch {
      return { status: 'failed' as const, done: NOTHING, begun: false };
    }
  });
  const { status, done, begun } = saved ?? { status: 'loading' as const, done: NOTHING, begun: false };
  return { status, done, begun, next: nextDay(done) };
}

/** Applies the theme and motion settings to the whole page. */
export function useAppearance() {
  const { theme, motion } = usePreferences();
  useEffect(() => {
    const device = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const light = theme === 'light' || (theme === 'system' && device.matches);
      document.documentElement.dataset.theme = light ? 'light' : 'dark';
    };
    apply();
    device.addEventListener('change', apply);
    return () => device.removeEventListener('change', apply);
  }, [theme]);
  useEffect(() => { document.documentElement.dataset.motion = motion; }, [motion]);
}
