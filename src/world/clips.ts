import { countries } from '../../content/countries/index.ts';
import { lab } from '../../content/lab.ts';
import { scenes } from '../../content/scenes/index.ts';
import { talks } from '../../content/talks/index.ts';
import { clip, SECOND, type Clip, type Voice } from '../content/clip-id.ts';

/** Every line that can be played outside the lessons. */
export function worldClips(): Clip[] {
  const clips = new Map<string, Clip>();
  const add = (voice: Voice, text: string) => { const c = clip(voice, text); clips.set(c.id, c); };
  for (const t of talks) {
    for (const turn of Object.values(t.turns)) {
      for (const l of turn.lines) add(t.cast[l.who]!, l.es);
      for (const r of turn.replies) add(t.you, r.es);
    }
    for (const e of Object.values(t.endings)) for (const l of e.lines) add(t.cast[l.who]!, l.es);
  }
  for (const c of countries) {
    for (const w of c.words) { add(c.voice, w.es); add(c.voice, w.example.es); }
    for (const s of c.sounds) for (const h of s.heard) add(c.voice, h.es);
  }
  for (const s of scenes) {
    for (const o of s.objects) { add(s.voice, o.es); add(s.voice, o.example.es); }
    for (const t of s.tasks) add(s.asks, t.es);
  }
  for (const es of lab.spoken()) add(SECOND, es);
  return [...clips.values()];
}
