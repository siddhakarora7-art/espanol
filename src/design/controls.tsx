import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { usePlayback, usePreferences } from '../app/hooks.ts';
import { audio } from '../services/audio.ts';
import { Icon } from './Icon.tsx';

const SHAPE = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-control px-5 py-2.5 text-body font-semibold transition-[opacity,background-color,transform] active:translate-y-px disabled:opacity-60';
const LOOKS = {
  /** The main action on a pigment field. */
  field: 'bg-on-field text-field hover:opacity-90',
  /** The main action on the page. */
  main: 'bg-accent text-ground hover:opacity-90',
  /** Everything else. */
  quiet: 'border border-soft text-ink hover:bg-raised',
};

export const Button = ({ look = 'main', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof LOOKS }) => (
  <button type="button" className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />
);

export const ButtonLink = ({ to, look = 'main', className = '', children }: { to: string; look?: keyof typeof LOOKS; className?: string; children: ReactNode }) => (
  <Link to={to} viewTransition className={`${SHAPE} ${LOOKS[look]} ${className}`}>{children}</Link>
);

/** Plays one recorded line. `text` is read out as part of the button's name. */
export function PlayButton({ src, text, size = 'size-11', hidden = false, slow = false }: {
  src: string; text: string; size?: string;
  /** Keeps the words secret, for exercises where you must listen. */
  hidden?: boolean;
  slow?: boolean;
}) {
  const playback = usePlayback();
  const chosen = usePreferences().speed;
  const speed = slow ? 0.65 : chosen;
  const mine = playback.src === src && (playback.speed < 0.7) === (speed < 0.7);
  const playing = mine && playback.status === 'playing';
  return (
    <span className="inline-flex flex-col">
      <button
        type="button" onClick={() => (playing ? audio.stop() : void audio.play(src, speed, { say: text }))}
        className={`grid ${size} shrink-0 place-items-center rounded-control border transition-colors ${playing ? 'border-accent bg-accent text-ground' : 'border-soft text-ink hover:bg-raised'}`}
      >
        {slow && !playing ? <span aria-hidden="true" className="text-small">Slow</span> : <Icon name={playing ? 'stop' : 'play'} className="size-5" />}
        <span className="sr-only">{playing ? 'Stop' : 'Play'} {hidden ? 'the recording' : <span lang="es">{text}</span>}{slow && ' slowly'}</span>
      </button>
      {mine && playback.status === 'failed' && <span role="alert" className="max-w-20 pt-1 text-small text-bad">{navigator.onLine ? 'Won’t play. Try again.' : 'Not downloaded. Connect to hear it.'}</span>}
      {mine && playback.status === 'device' && <span role="status" className="max-w-20 pt-1 text-small text-soft">Read by your device</span>}
    </span>
  );
}

/** One choice from a short list. */
export function Choice<T extends string | number>({ legend, hint, name, options, value, onChange }: {
  legend: string; hint?: string; name: string; options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      {hint && <p className="text-small text-soft">{hint}</p>}
      <div className="mt-3 inline-flex max-w-full flex-wrap rounded-control border border-soft">
        {options.map((option) => (
          <label key={option.value} className="relative cursor-pointer first:rounded-l-control last:rounded-r-control has-checked:bg-accent has-checked:font-semibold has-checked:text-ground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
            <input
              type="radio" name={name} value={option.value} checked={option.value === value}
              onChange={() => onChange(option.value)} className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="flex min-h-11 items-center px-3 sm:px-4">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
