import { preferences } from './preferences.ts';

/** Your device's own Spanish voices, used for single words that have no recording. */
export interface DeviceVoice { id: string; name: string; region: string; offline: boolean }

const engine = globalThis.speechSynthesis as SpeechSynthesis | undefined;
let voices: SpeechSynthesisVoice[] = [];
let listed: DeviceVoice[] = [];
const listeners = new Set<() => void>();

const REGION = new Intl.DisplayNames(['en'], { type: 'region' });
const regionOf = (lang: string) => {
  const code = lang.split(/[-_]/).at(-1)!.toUpperCase();
  try { return code === '419' ? 'Latin America' : code.length === 2 && code !== 'ES' ? (REGION.of(code) ?? '') : 'Spain'; } catch { return ''; }
};

function refresh() {
  voices = (engine?.getVoices() ?? []).filter((v) => /^es\b|^es[-_]/i.test(v.lang));
  listed = voices.map((v) => ({ id: v.voiceURI, name: v.name, region: regionOf(v.lang), offline: v.localService }));
  listeners.forEach((tell) => tell());
}
refresh();
// Browsers load the list late, and some never announce it.
engine?.addEventListener?.('voiceschanged', refresh);

export const speech = {
  voices: () => listed,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  /** The voice you chose, or else a Latin American one that works offline. Without a connection, only voices that work offline. */
  current(): SpeechSynthesisVoice | undefined {
    const { voice } = preferences.get();
    const usable = navigator.onLine ? voices : voices.filter((v) => v.localService);
    return usable.find((v) => v.voiceURI === voice)
      ?? [...usable].sort((a, b) => Number(b.localService) - Number(a.localService) || Number(/ES$/i.test(a.lang)) - Number(/ES$/i.test(b.lang)))[0];
  },
  say(text: string): boolean {
    const voice = speech.current();
    if (!engine || !voice) return false;
    engine.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = preferences.get().speed;
    engine.speak(line);
    return true;
  },
  /** Says each word on its own. `onWord` gets its position, then undefined at the end. */
  spell(words: readonly string[], onWord: (index: number | undefined) => void): () => void {
    const voice = speech.current();
    if (!engine || !voice) return () => {};
    let live = true;
    const next = (i: number) => {
      if (!live) return;
      if (i >= words.length) { onWord(undefined); return; }
      onWord(i);
      const line = new SpeechSynthesisUtterance(words[i]!);
      line.voice = voice;
      line.lang = voice.lang;
      line.rate = Math.min(preferences.get().speed, 0.85);
      line.onend = () => setTimeout(() => next(i + 1), 250);
      line.onerror = () => { if (live) onWord(undefined); };
      engine.speak(line);
    };
    engine.cancel();
    next(0);
    return () => { live = false; engine.cancel(); };
  },
};
