import { clipId, type Voice } from '../content/clip-id.ts';
import { phaseOf } from '../content/phases.ts';
import { speech } from './speech.ts';

export interface Playback {
  src: string | null;
  speed: number;
  /** `device` means the recording couldn't be loaded, so a voice on this device read the line. */
  status: 'idle' | 'playing' | 'failed' | 'device';
}

/** Where a recorded line lives. The path is relative, so it works under any address. */
export const clipUrl = (day: number, voice: Voice, text: string) =>
  `${import.meta.env.BASE_URL}audio/p${phaseOf(day)}/${clipId(voice, text)}.m4a`;

const SILENT: Playback = { src: null, speed: 1, status: 'idle' };
let state = SILENT;
let element: HTMLAudioElement | undefined;
/** Counts requests, so an interrupted clip is never reported as a broken one. */
let request = 0;
let finished: (() => void) | undefined;
const listeners = new Set<() => void>();
const update = (next: Playback) => {
  state = next;
  listeners.forEach((tell) => tell());
};

function player() {
  if (!element) {
    element = new Audio();
    element.addEventListener('ended', () => {
      update(SILENT);
      const next = finished;
      finished = undefined;
      next?.();
    });
  }
  return element;
}

export const audio = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  /** Plays one clip and stops whatever was playing. Slowing down keeps the pitch. `onEnd` runs only if it finishes. `say` is read aloud if the clip can't be loaded. */
  async play(src: string, speed: number, { onEnd, quiet = false, say }: { onEnd?: () => void; quiet?: boolean; say?: string } = {}) {
    const mine = ++request;
    const el = player();
    finished = onEnd;
    el.src = src;
    el.preservesPitch = true;
    el.defaultPlaybackRate = speed;
    el.playbackRate = speed;
    update({ src, speed, status: 'playing' });
    try {
      await el.play();
    } catch {
      // Browsers may refuse a clip that starts by itself. That is not worth an error message.
      if (mine !== request) return;
      const read = !quiet && say !== undefined && speech.say(say);
      update(quiet ? SILENT : { src, speed, status: read ? 'device' : 'failed' });
    }
  },
  stop() {
    request++;
    finished = undefined;
    element?.pause();
    update(SILENT);
  },
};
