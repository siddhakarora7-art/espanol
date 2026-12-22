import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlayback, useVoices } from '../../app/hooks.ts';
import { tokenize } from '../../content/words.ts';
import { Button, Choice, PlayButton } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import type { Spoken } from '../../engine/summary.ts';
import { audio } from '../../services/audio.ts';
import { db } from '../../services/db.ts';
import { MicrophoneError, startRecording, waveform, type MicrophoneProblem, type Take } from '../../services/recorder.ts';
import { preferences } from '../../services/preferences.ts';
import { speech } from '../../services/speech.ts';

const PROBLEM: Record<MicrophoneProblem, string> = {
  unsupported: 'This browser can’t record. You can still say it aloud with the recording, then move on.',
  blocked: 'The microphone is blocked for this site. Allow it in your browser’s site settings, then try again. You can also just say it aloud and move on.',
  missing: 'No microphone was found. Connect one and try again, or say it aloud and move on.',
  failed: 'The recording didn’t work. Close other apps that use the microphone, then try again.',
};
export const RATINGS = [{ value: 'unclear', label: 'Not yet' }, { value: 'close', label: 'Close' }, { value: 'clear', label: 'Clear' }] as const;

/** A playable address for bytes held in memory. */
export function useClip(take: Pick<Take, 'bytes' | 'type'> | undefined) {
  const url = useMemo(() => take && URL.createObjectURL(new Blob([take.bytes], { type: take.type })), [take]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

/** Record yourself, then compare with the reference by ear and by eye. Nothing here pretends to score you. */
export function Speak({ day, id, es, reference }: { day: number; id: string; es: string; reference?: string }) {
  const key = `${day}:${id}`;
  const [take, setTake] = useState<Take>();
  const [state, setState] = useState<'idle' | 'starting' | 'recording'>('idle');
  const [problem, setProblem] = useState<MicrophoneProblem>();
  const [rating, setRating] = useState<Spoken['rating']>();
  const rated = useRef<Promise<number | undefined>>(undefined);
  const gone = useRef(false);
  const finish = useRef<() => Promise<Take>>(undefined);
  const mine = useClip(take);
  const playback = usePlayback();

  useEffect(() => {
    db.recordings.get(key).then((saved) => { if (saved) setTake((now) => now ?? saved); }, () => { /* Nothing saved to show. */ });
    gone.current = false;
    return () => { gone.current = true; void finish.current?.().catch(() => {}); };
  }, [key]);

  const stop = async () => {
    const end = finish.current;
    finish.current = undefined;
    if (!end) return;
    setState('idle');
    try {
      const next = await end();
      setTake(next);
      setRating(undefined);
      rated.current = undefined;
      await db.recordings.put({ key, day, es, at: Date.now(), ...next }).catch(() => { /* Still playable until you leave. */ });
    } catch (e) {
      setProblem(e instanceof MicrophoneError ? e.problem : 'failed');
    }
  };
  const start = async () => {
    audio.stop();
    setProblem(undefined);
    setState('starting');
    try {
      const end = await startRecording(() => void stop());
      // You may have left while the browser was asking. Let go of the microphone at once.
      if (gone.current) { void end().catch(() => {}); return; }
      finish.current = end;
      setState('recording');
    } catch (e) {
      setProblem(e instanceof MicrophoneError ? e.problem : 'failed');
      setState('idle');
    }
  };
  const rate = (value: Spoken['rating']) => {
    setRating(value);
    const first = rated.current;
    rated.current ??= Promise.resolve(db.spoken.add({ at: Date.now(), day, key: id, rating: value }));
    // Changing your mind corrects the same rating instead of adding another.
    (first ? first.then((saved) => db.spoken.update(saved!, { rating: value })) : rated.current).catch(() => { rated.current = undefined; });
  };
  const both = () => void audio.play(reference!, preferences.get().speed, { onEnd: () => setTimeout(() => void audio.play(mine!, 1), 300) });
  const recording = state === 'recording';

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => (recording ? void stop() : void start())} disabled={state === 'starting'}>
          <Icon name={recording ? 'stop' : 'record'} className="size-5" />{recording ? 'Stop recording' : take ? 'Record again' : 'Record yourself'}
        </Button>
        {mine && reference && !recording && <Button look="quiet" onClick={both}>Play both</Button>}
        <p role="status" className="text-soft">{recording ? 'Recording. Speak now.' : playback.src === mine && mine ? 'Playing you' : ''}</p>
      </div>
      {problem && <p role="alert" className="mt-3 max-w-prose text-bad">{PROBLEM[problem]}</p>}
      {take && mine && !recording && (
        <>
          <Compare reference={reference} mine={mine} take={take} es={es} />
          <div className="mt-6">
            <Choice name={`rating-${id}`} legend="How did it sound to you?" hint="Your own judgement. The app doesn’t score your voice." options={RATINGS} value={rating ?? ('' as Spoken['rating'])} onChange={rate} />
          </div>
        </>
      )}
    </div>
  );
}

type Wave = { peaks: number[]; seconds: number };

/** Both recordings on the same time scale, so rhythm and length can be compared. */
function Compare({ reference, mine, take, es }: { reference: string | undefined; mine: string; take: Take; es: string }) {
  const [waves, setWaves] = useState<{ theirs?: Wave | undefined; yours?: Wave | undefined }>();
  useEffect(() => {
    let live = true;
    const theirs = reference ? fetch(reference).then((r) => r.arrayBuffer()).then((b) => waveform(b)).catch(() => undefined) : Promise.resolve(undefined);
    void Promise.all([theirs, waveform(take.bytes)]).then(([a, b]) => { if (live) setWaves({ theirs: a, yours: b }); });
    return () => { live = false; };
  }, [reference, take]);
  const longest = Math.max(waves?.theirs?.seconds ?? 0, waves?.yours?.seconds ?? 0);
  const row = (name: string, src: string, text: string, wave: Wave | undefined) => (
    <div className="grid grid-cols-[2.75rem_1fr] items-center gap-x-4 py-2">
      <PlayButton src={src} text={text} />
      <div>
        <p className="text-small text-soft">{name}{wave && `, ${wave.seconds.toFixed(1)} seconds`}</p>
        {wave && (
          <svg viewBox={`0 0 ${Math.max(1, Math.round(longest * 24))} 20`} preserveAspectRatio="none" aria-hidden="true" className="block h-10 w-full">
            {wave.peaks.map((p, i) => <rect key={i} x={i + 0.15} width={0.7} y={10 - Math.max(0.6, p * 10)} height={Math.max(1.2, p * 20)} fill="currentColor" className={name === 'You' ? 'text-accent' : 'text-soft'} />)}
          </svg>
        )}
      </div>
    </div>
  );
  return (
    <div className="mt-5 border-y border-line py-2">
      {reference && row('Reference', reference, es, waves?.theirs)}
      {row('You', mine, 'your recording', waves?.yours)}
    </div>
  );
}

/** Says a sentence one word at a time with the device's voice, showing each word as it goes. */
export function WordByWord({ es }: { es: string }) {
  const voices = useVoices();
  const [at, setAt] = useState<number>();
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  const words = tokenize(es);
  if (!voices.length || words.length < 2) return null;
  const toggle = () => {
    if (at !== undefined) { cancel.current?.(); setAt(undefined); return; }
    audio.stop();
    cancel.current = speech.spell(words, setAt);
  };
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <button type="button" onClick={toggle} className="min-h-11 underline underline-offset-4">{at === undefined ? 'Word by word' : 'Stop'}</button>
      {at !== undefined && <span lang="es" className="es text-lead! font-bold text-accent">{words[at]}</span>}
    </p>
  );
}
