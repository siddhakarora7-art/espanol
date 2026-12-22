import { hash } from './hash.ts';
import type { VOICES } from './schema.ts';

export type Voice = (typeof VOICES)[number];
export interface Clip {
  id: string;
  text: string;
  voice: Voice;
}

/** Voices A and B, chosen by the learner. A leads; B gives a second model to listen to. */
export const MAIN: Voice = 'mx-a';
export const SECOND: Voice = 'mx-b';

export const clean = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** The file name of a clip follows from what is said and by whom, so nothing can point at the wrong one. */
export const clipId = (voice: Voice, text: string) => hash(`${voice}|${clean(text)}`).toString(36);

export const clip = (voice: Voice, text: string): Clip => ({
  id: clipId(voice, text), text: clean(text), voice,
});
