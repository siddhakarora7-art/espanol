import { useLiveQuery } from 'dexie-react-hooks';
import { useReducedMotion } from 'motion/react-sync';
import { useEffect, useSyncExternalStore } from 'react';
import { COURSE_DAYS, doneDays, nextDay, skippedDays, type LessonProgress } from '../engine/course.ts';
import { summarise, type Summary } from '../engine/summary.ts';
import { audio } from '../services/audio.ts';
import { db } from '../services/db.ts';
import { install } from '../services/install.ts';
import { countRecordings, download, offline, phasesAhead } from '../services/offline.ts';
import { pace } from '../services/pace.ts';
import { preferences } from '../services/preferences.ts';
import { addTime } from '../services/record.ts';
import { speech } from '../services/speech.ts';

export const usePreferences = () => useSyncExternalStore(preferences.subscribe, preferences.get);
export const useVoices = () => useSyncExternalStore(speech.subscribe, speech.voices);
export const usePlayback = () => useSyncExternalStore(audio.subscribe, audio.get);
export const useOffline = () => useSyncExternalStore(offline.subscribe, offline.get);
export const useInstall = () => useSyncExternalStore(install.subscribe, install.get);

/** Downloads the recordings you'll need next, a few seconds after the app opens and whenever the connection returns. */
export function useAutoDownload() {
  const { welcomed, autoDownload } = usePreferences();
  const { status, next } = useCourse();
  const { app } = useOffline();
  const day = next ?? COURSE_DAYS;
  const wanted = welcomed && autoDownload && status === 'ready' && app === 'ready';
  useEffect(() => {
    if (!wanted) return;
    const go = async () => {
      const connection = (navigator as { connection?: { saveData?: boolean; type?: string } }).connection;
      if (connection?.saveData || connection?.type === 'cellular') return;
      await countRecordings();
      const missing = phasesAhead(day).filter((phase) => offline.get().phases?.some((p) => p.phase === phase && p.have < p.of));
      if (missing.length) await download(missing);
    };
    // Anything you open or play first should not have to wait for this.
    const timer = setTimeout(go, 5000);
    addEventListener('online', go);
    return () => { clearTimeout(timer); removeEventListener('online', go); };
  }, [wanted, day]);
}

/** True when the device or the app's own setting asks for no movement, or the device can't keep up with it. */
export function useStillness() {
  const device = useReducedMotion();
  const calm = useCalm();
  return usePreferences().motion === 'reduce' || device === true || calm;
}
export const useCalm = () => useSyncExternalStore(pace.subscribe, pace.calm);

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
  const skipped = skippedDays(progress);
  return { status, progress, done, next: nextDay(done, skipped), reached: (day: number) => done.has(day) || skipped.has(day) };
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
