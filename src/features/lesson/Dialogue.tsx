import { useEffect, useRef, useState } from 'react';
import { usePlayback, usePreferences } from '../../app/hooks.ts';
import type { Voice } from '../../content/clip-id.ts';
import type { DayLesson } from '../../content/schema.ts';
import { Button, Choice, PlayButton } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import { TapText } from '../../design/TapText.tsx';
import { audio, clipUrl } from '../../services/audio.ts';
import { preferences } from '../../services/preferences.ts';

type Listening = DayLesson['listening'];

/** Plays lines one after another, with a breath between them. `at` is the line being played. */
export function useSequence(sources: string[]) {
  const [at, setAt] = useState<number>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const playback = usePlayback();
  const play = (i: number) => {
    clearTimeout(timer.current);
    setAt(i);
    void audio.play(sources[i]!, preferences.get().speed, {
      onEnd: () => {
        if (i + 1 >= sources.length) { setAt(undefined); return; }
        // If something else has started meanwhile, leave it alone.
        timer.current = setTimeout(() => { if (audio.get().status === 'idle') play(i + 1); else setAt(undefined); }, 350);
      },
    });
  };
  const stop = () => { clearTimeout(timer.current); setAt(undefined); audio.stop(); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const failed = at !== undefined && playback.status === 'failed';
  const elsewhere = at !== undefined && playback.src !== null && playback.src !== sources[at];
  return { at: failed || elsewhere ? undefined : at, failed, play, stop };
}

export const SpeedChoice = () => (
  <Choice
    name="speed" legend="Speaking speed" value={usePreferences().speed} onChange={(speed) => preferences.set({ speed })}
    options={[{ value: 0.7, label: 'Slow' }, { value: 0.85, label: 'Relaxed' }, { value: 1, label: 'Natural' }]}
  />
);

const sourcesOf = (day: number, { lines, cast }: Listening) => lines.map((l) => clipUrl(day, cast[l.who] as Voice, l.es));

/** The conversation by ear alone: a strip you can start from any line. */
export function Listen({ day, listening }: { day: number; listening: Listening }) {
  const { lines } = listening;
  const { at, failed, play, stop } = useSequence(sourcesOf(day, listening));
  const people = Object.keys(listening.cast);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button onClick={() => (at === undefined ? play(0) : stop())}>
          <Icon name={at === undefined ? 'play' : 'stop'} className="size-5" />{at === undefined ? 'Play all of it' : 'Stop'}
        </Button>
        <p role="status" className="text-soft">{failed ? 'The recording won’t play. Try again.' : at !== undefined ? `${lines[at]!.who} is speaking` : `${lines.length} lines, ${people.join(' and ')}`}</p>
      </div>
      <div role="group" aria-label="Start from a line" className="mt-4 flex gap-1">
        {lines.map((line, i) => (
          <button
            key={i} type="button" aria-label={`Line ${i + 1}, ${line.who}`} onClick={() => play(i)}
            className="group flex h-14 min-w-2 flex-1 flex-col justify-center"
          >
            {/* Each speaker has a height, so you can see who talks when. */}
            <span className={`w-full rounded-[2px] ${i === at ? 'bg-accent' : 'bg-line group-hover:bg-soft'} ${['h-10', 'h-5', 'h-8', 'h-3'][people.indexOf(line.who)] ?? 'h-6'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** The same conversation in writing, line by line. */
export function Transcript({ day, listening }: { day: number; listening: Listening }) {
  const [english, setEnglish] = useState(false);
  const sources = sourcesOf(day, listening);
  const { at, play, stop } = useSequence(sources);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Button look="quiet" onClick={() => (at === undefined ? play(0) : stop())}><Icon name={at === undefined ? 'play' : 'stop'} className="size-5" />{at === undefined ? 'Play and read along' : 'Stop'}</Button>
        <Button look="quiet" aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? 'Hide the English' : 'Show the English'}</Button>
      </div>
      <ol className="mt-6 border-t border-line">
        {listening.lines.map((line, i) => (
          <li key={i} className={`grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-line py-3 ${i === at ? 'bg-raised' : ''}`}>
            <PlayButton src={sources[i]!} text={line.es} />
            <div>
              <p className="text-small text-soft">{line.who}</p>
              <TapText es={line.es} glosses={listening.glosses} className="text-lead!" />
              {english && <p className="mt-0.5 text-soft">{line.en}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
