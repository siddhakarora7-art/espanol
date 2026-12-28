/** Notices when this device can't draw the moving skies smoothly, such as an older phone or one saving its battery, and asks for a calmer version. */

import { preferences } from './preferences.ts';

const KEY = 'espanol.calm';
/** Slower than about 38 frames a second, in milliseconds between frames. */
const SLOW = 26;
const FRAMES = 24;

let calm = false;
const listeners = new Set<() => void>();
const remember = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* Then it's measured again next time. */ } };

function settle() {
  calm = true;
  document.documentElement.dataset.pace = 'calm';
  listeners.forEach((tell) => tell());
}

export const pace = {
  /** True once the calmer version has been chosen. It lasts until the app is closed. */
  calm: () => calm,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  /** Watches a few frames once the first page has settled. */
  watch() {
    try { if (sessionStorage.getItem(KEY)) { settle(); return; } } catch { /* Measured instead. */ }
    // Nothing moves then, so there's nothing to keep up with.
    if (preferences.get().motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gaps: number[] = [];
    let last = 0;
    const tick = (now: number) => {
      if (calm) return;
      if (last && document.visibilityState === 'visible') gaps.push(now - last);
      last = now;
      const middle = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 0;
      // Very slow devices shouldn't have to wait for the whole measurement.
      if (gaps.length >= FRAMES || (gaps.length >= 6 && middle > 70)) { if (middle > SLOW) { remember(); settle(); } return; }
      requestAnimationFrame(tick);
    };
    setTimeout(() => requestAnimationFrame(tick), 900);
  },
  /** The flight measures itself, because it asks more of a device than anything else. */
  tooSlow() { remember(); settle(); },
};
