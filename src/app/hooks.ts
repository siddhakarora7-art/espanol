import { useLiveQuery } from 'dexie-react-hooks';
import { useReducedMotion } from 'motion/react-sync';
import { useEffect, useSyncExternalStore } from 'react';
import { doneDays, nextDay, skippedDays, type LessonProgress } from '../engine/course.ts';
import { summarise, type Summary } from '../engine/summary.ts';
import { audio } from '../services/audio.ts';
import { db } from '../services/db.ts';
import { preferences } from '../services/preferences.ts';
import { addTime } from '../services/record.ts';
import { speech } from '../services/speech.ts';

export const usePreferences = () => useSyncExternalStore(preferences.subscribe, preferences.get);
export const useVoices = () => useSyncExternalStore(speech.subscribe, speech.voices);
export const usePlayback = () => useSyncExternalStore(audio.subscribe, audio.get);

/** True when the device or the app's own setting asks for no movement. */
export function useStillness() {
  const device = useReducedMotion();
  return usePreferences().motion === 'reduce' || device === true;
}

const NOTHING: LessonProgress[] = [];

/** Saved progress, kept up to date. `failed` means this browser will not let the app save. */
export function useCourse() {
  const saved = useLiveQuery(async () => {
    try {
      return { status: 'ready' as const, progress: await db.lessonProgress.toArray() };
    } catch {
      return { status: 'failed' as const, progress: NOTHING };
    }
  });
  const { status, progress } = saved ?? { status: 'loading' as const, progress: NOTHING };
  const done = doneDays(progress);
  return { status, progress, done, next: nextDay(done, skippedDays(progress)) };
}

/** Every figure on the dashboard, worked out from what is saved. Undefined while loading, or if nothing can be read. */
export function useSummary(): Summary | undefined {
  return useLiveQuery(async () => {
    try {
      const [progress, attempts, cards, time, spoken, writings, assessments] = await Promise.all([
        db.lessonProgress.toArray(), db.attempts.toArray(), db.cards.toArray(), db.studyTime.toArray(), db.spoken.toArray(), db.writings.toArray(), db.assessments.toArray()]);
      return summarise({ progress, attempts, cards, time, spoken, writings, assessments }, Date.now());
    } catch {
      return undefined;
    }
  });
}

const TICK = 10;
const IDLE = 120_000;

/** Counts time while you are here and active. It pauses when the page is hidden or left alone for two minutes. */
export function useStudyTime(day?: number, on = true) {
  useEffect(() => {
    if (!on) return;
    let active = Date.now();
    const touch = () => { active = Date.now(); };
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((name) => addEventListener(name, touch, { passive: true, capture: true }));
    const timer = setInterval(() => {
      if (audio.get().status === 'playing') touch();
      if (document.visibilityState === 'visible' && Date.now() - active < IDLE) addTime(TICK, day).catch(() => { /* The page already says when nothing can be saved. */ });
    }, TICK * 1000);
    return () => {
      clearInterval(timer);
      events.forEach((name) => removeEventListener(name, touch, { capture: true }));
    };
  }, [day, on]);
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
