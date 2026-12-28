import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { usePlayback, usePreferences } from '../app/hooks.ts';
import { audio } from '../services/audio.ts';
import { Icon } from './Icon.tsx';

const SHAPE = 'inline-flex min-h-12 items-center justify-center gap-2.5 springy rounded-full px-6 py-2.5 text-body font-semibold disabled:pointer-events-none disabled:opacity-55';
const LOOKS = {
  /** The main action on a sky. */
  field: 'bg-[#fff] text-[#0c0d10] shadow-[0_12px_30px_-12px_rgb(10_20_50/.55)]',
  /** Any other action on a sky. */
  glass: 'glass-deep text-[#fff]',
  /** The main action on the page. */
  main: 'bg-ink text-ground shadow-[0_12px_26px_-14px_rgb(0_0_0/.6)]',
  /** Everything else. */
  quiet: 'bg-ink/9 text-ink hover:bg-ink/14',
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
        className={`grid ${size} shrink-0 place-items-center rounded-full springy ${playing ? 'bg-accent text-ground' : 'bg-ink/9 text-ink hover:bg-ink/14'}`}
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
      <div className="mt-3 inline-flex max-w-full flex-wrap rounded-[1.6rem] bg-ink/8 p-1">
        {options.map((option) => (
          <label key={option.value} className="relative cursor-pointer rounded-full transition-colors duration-200 has-checked:bg-ink has-checked:font-semibold has-checked:text-ground has-checked:shadow-[0_6px_16px_-8px_rgb(0_0_0/.6)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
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
