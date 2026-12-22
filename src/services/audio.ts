import { clipId, type Voice } from '../content/clip-id.ts';
import { phaseOf } from '../content/phases.ts';

export interface Playback {
  src: string | null;
  status: 'idle' | 'playing' | 'failed';
}

/** Where a recorded line lives. The path is relative, so it works under any address. */
export const clipUrl = (day: number, voice: Voice, text: string) =>
  `${import.meta.env.BASE_URL}audio/p${phaseOf(day)}/${clipId(voice, text)}.m4a`;

let state: Playback = { src: null, status: 'idle' };
let element: HTMLAudioElement | undefined;
/** Counts requests, so an interrupted clip is never reported as a broken one. */
let request = 0;
const listeners = new Set<() => void>();
const update = (next: Playback) => {
  state = next;
  listeners.forEach((tell) => tell());
};

function player() {
  if (!element) {
    element = new Audio();
    element.addEventListener('ended', () => update({ src: null, status: 'idle' }));
  }
  return element;
}

export const audio = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  /** Plays one clip and stops whatever was playing. Slowing down keeps the pitch. */
  async play(src: string, speed: number) {
    const mine = ++request;
    const el = player();
    el.src = src;
    el.preservesPitch = true;
    el.defaultPlaybackRate = speed;
    el.playbackRate = speed;
    update({ src, status: 'playing' });
    try {
      await el.play();
    } catch {
      if (mine === request) update({ src, status: 'failed' });
    }
  },
  stop() {
    request++;
    element?.pause();
    update({ src: null, status: 'idle' });
  },
};
