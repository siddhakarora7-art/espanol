import { useEffect, useState } from 'react';
import { usePreferences } from '../../app/hooks.ts';
import { Button, Choice, PlayButton } from '../../design/controls.tsx';
import { Es } from '../../design/Text.tsx';
import { clipUrl } from '../../services/audio.ts';
import { preferences } from '../../services/preferences.ts';
import { requestProtection, storageProtection, type Protection } from '../../services/storage.ts';

const SAMPLE = 'Buenos días, Diego.';

export function SoundCheck() {
  const { speed } = usePreferences();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <PlayButton src={clipUrl(1, 'mx-b', SAMPLE)} text={SAMPLE} />
        <p className="leading-snug"><Es className="font-bold">{SAMPLE}</Es> <span className="block text-soft">Good morning, Diego.</span></p>
      </div>
      <Choice
        name="speed" legend="Speaking speed" hint="Applies the next time you press play. You can change it whenever you like."
        value={speed} onChange={(value) => preferences.set({ speed: value })}
        options={[{ value: 0.7, label: 'Slow' }, { value: 0.85, label: 'Relaxed' }, { value: 1, label: 'Natural' }]}
      />
    </div>
  );
}

export function ThemeChoice() {
  const { theme } = usePreferences();
  return (
    <Choice
      name="theme" legend="Appearance" value={theme} onChange={(value) => preferences.set({ theme: value })}
      options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'system', label: 'Match device' }]}
    />
  );
}

export function MotionChoice() {
  const { motion } = usePreferences();
  return (
    <Choice
      name="motion" legend="Movement" value={motion} onChange={(value) => preferences.set({ motion: value })}
      options={[{ value: 'system', label: 'Match device' }, { value: 'reduce', label: 'Keep it still' }]}
    />
  );
}

const RESULT: Record<Protection, string> = {
  protected: 'Protected. This browser has agreed not to clear your progress to free up space. Clearing the site’s data yourself still deletes it.',
  unprotected: 'Not protected yet. Your progress is saved, but this browser may clear it if the device runs low on space or you stay away for a long time.',
  unavailable: 'This browser doesn’t offer protection. Your progress is saved, but it may be cleared if the device runs low on space or you stay away for a long time.',
};

/** Asks the browser to keep saved progress, and reports what it actually answered. */
export function ProtectProgress() {
  const [state, setState] = useState<Protection>();
  const [asked, setAsked] = useState(false);
  useEffect(() => { storageProtection().then(setState, () => setState('unavailable')); }, []);
  const ask = async () => {
    setState(await requestProtection().catch(() => 'unavailable' as const));
    setAsked(true);
  };
  return (
    <div>
      <p role="status" className="min-h-[3lh] max-w-prose">
        {state && RESULT[state]}
        {asked && state === 'unprotected' && ' The browser said no this time. It’s more likely to agree once you’ve used the app for a few days, so try again from Settings.'}
      </p>
      {state === 'unprotected' && !asked && <Button look="quiet" className="mt-4" onClick={() => void ask()}>Protect my progress</Button>}
    </div>
  );
}
