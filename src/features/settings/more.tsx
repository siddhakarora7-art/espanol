import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { usePreferences, useVoices } from '../../app/hooks.ts';
import { Button } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import { db, type Flag } from '../../services/db.ts';
import { preferences } from '../../services/preferences.ts';
import { speech } from '../../services/speech.ts';

/** Single words without a recording are read by a voice on the device. */
export function VoiceChoice() {
  const voices = useVoices();
  const { voice } = usePreferences();
  if (!voices.length) return <div><h3 className="font-semibold">Voice for single words</h3><p className="mt-1 max-w-prose text-soft">This browser has no Spanish voice, so word-by-word playback is off. The recordings in every lesson still work. You can usually add a Spanish voice in your device’s speech settings.</p></div>;
  const current = voices.find((v) => v.id === voice)?.id ?? '';
  return (
    <div>
      <label className="block"><span className="block font-semibold">Voice for single words</span>
        <span className="block max-w-prose text-small text-soft">Lessons use their own recordings. This voice reads any other word you tap, and word-by-word playback.</span>
        <span className="relative mt-3 block w-full max-w-md">
        <select value={current} onChange={(e) => preferences.set({ voice: e.target.value })} className="min-h-12 w-full appearance-none rounded-control border border-soft bg-ground py-2 pr-11 pl-3">
          <option value="">Best available</option>
          {voices.map((v) => <option key={v.id} value={v.id}>{v.name}{v.region && `, ${v.region}`} ({v.offline ? 'works offline' : 'needs internet'})</option>)}
        </select>
        <Icon name="open" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" />
        </span>
      </label>
      <Button look="quiet" className="mt-4" onClick={() => speech.say('Buenos días. ¿Cómo estás?')}>Hear this voice</Button>
    </div>
  );
}

/** Mistakes you reported in the lessons, ready to copy into a message or an issue. */
export function Reports() {
  const flags = useLiveQuery(() => db.flags.toArray().catch((): Flag[] => []));
  const [copied, setCopied] = useState<'yes' | 'no'>();
  if (!flags?.length) return <p className="max-w-prose text-soft">If something in a lesson looks wrong, press “This looks wrong” under the answer. Your reports are listed here, and stay on this device.</p>;
  const text = flags.map((f) => `Day ${f.day}, ${f.key}: ${f.shown}`).join('\n');
  return (
    <div>
      <p>{flags.length === 1 ? 'You’ve reported one thing' : `You’ve reported ${flags.length} things`} that looked wrong.</p>
      <pre className="mt-3 max-h-60 overflow-auto rounded-control bg-raised p-4 font-en text-small whitespace-pre-wrap" tabIndex={0}>{text}</pre>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button look="quiet" onClick={() => { navigator.clipboard?.writeText(text).then(() => setCopied('yes'), () => setCopied('no')); }}>Copy the reports</Button>
        <Button look="quiet" onClick={() => void db.flags.clear().catch(() => {})}>Clear them</Button>
        <span role="status" className="text-soft">{copied === 'yes' ? 'Copied' : copied === 'no' ? 'Couldn’t copy. Select the text instead.' : ''}</span>
      </div>
    </div>
  );
}
