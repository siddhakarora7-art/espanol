import { useEffect } from 'react';
import { useCourse, useInstall, useOffline, usePreferences } from '../../app/hooks.ts';
import { PHASES, WORLD } from '../../content/phases.ts';
import { Button, Choice } from '../../design/controls.tsx';
import { install, type InstallWay } from '../../services/install.ts';
import { countRecordings, download, removeRecordings, stopDownload, type PhaseAudio } from '../../services/offline.ts';
import { preferences } from '../../services/preferences.ts';
import { size } from './Backup.tsx';

const HOW: Partial<Record<InstallWay, { place: string; add: string }>> = {
  iphone: { place: 'Home Screen', add: 'In Safari, tap Share, then “Add to Home Screen”. If you can’t see Share, tap the ••• button first.' },
  ipad: { place: 'Home Screen', add: 'In Safari, tap Share, then “Add to Home Screen”.' },
  'mac-safari': { place: 'Dock', add: 'In Safari’s File menu, choose “Add to Dock”.' },
};

/** How to install it in this browser, including how to take your progress along where that is needed. */
export function InstallApp() {
  const way = useInstall();
  const { progress } = useCourse();
  if (way === 'installed') return <p className="max-w-prose">You’re using the installed app.</p>;
  if (way === 'button') return (
    <div>
      <p className="max-w-prose">Install ESPAÑOL to open it in its own window. Your progress comes with you.</p>
      <Button look="quiet" className="mt-4" onClick={() => void install.ask()}>Install ESPAÑOL</Button>
    </div>
  );
  const how = HOW[way];
  if (!how) return <p className="max-w-prose">This browser doesn’t offer to install it, but ESPAÑOL works the same here. Safari, Chrome and Edge can usually install it.</p>;
  const moving = progress.length > 0;
  return (
    <div className="max-w-prose space-y-4">
      <p>Safari can delete a website’s saved data if you use Safari for seven days without visiting it. Apps on your {how.place} are exempt.</p>
      <ol className="list-decimal space-y-2 pl-6 marker:font-semibold">
        {moving && <li>Save a backup, under Backup on this page.</li>}
        <li>{how.add}</li>
        <li>Open ESPAÑOL from your {how.place}, and always use it from there.</li>
        {moving && <li>On its first page, choose “Restore a backup” and pick the file.</li>}
      </ol>
      <p className="text-soft">The installed app keeps its own progress, separate from Safari’s.</p>
    </div>
  );
}

const APP = {
  preparing: 'Storing the app and its lessons on this device.',
  ready: 'The app and every written lesson open without a connection.',
  interrupted: 'The app couldn’t be stored this time, perhaps because the connection dropped. It tries again whenever you open it.',
  unavailable: 'This browser can’t store the app, so you need a connection. Private windows often block it.',
};

export function OfflineUse() {
  const { app, phases, busy, problem } = useOffline();
  const { autoDownload } = usePreferences();
  useEffect(() => { void countRecordings(); }, []);
  // The course first, then the world.
  const list = [...phases ?? []].sort((a, b) => (a.phase || Infinity) - (b.phase || Infinity));
  const missing = list.filter((p) => p.have < p.of);
  const unrecorded = phases ? PHASES.filter((p) => !phases.some((x) => x.phase === p.phase)).map((p) => p.name) : [];
  const byHand = () => preferences.set({ autoDownload: false });
  return (
    <>
      <p role="status" className="max-w-prose">{APP[app]}</p>
      {app !== 'unavailable' && app !== 'interrupted' && phases && (
        <>
          <Choice
            name="download" legend="Download recordings" hint="Automatically means the phase you’re in, the next one, and the World page."
            value={autoDownload ? 'auto' : 'ask'} onChange={(value) => preferences.set({ autoDownload: value === 'auto' })}
            options={[{ value: 'auto', label: 'Automatically' }, { value: 'ask', label: 'When I ask' }]}
          />
          <div className="max-w-xl">
            <ul className="border-t border-line">
              {list.map((p) => (
                <Phase
                  key={p.phase} audio={p} busy={busy?.includes(p.phase) ?? false} free={!busy}
                  onStop={() => { byHand(); stopDownload(); }} onRemove={() => { byHand(); void removeRecordings(p.phase); }}
                />
              ))}
            </ul>
            {missing.length > 1 && <Button look="quiet" className="mt-4" disabled={!!busy} onClick={() => void download(missing.map((p) => p.phase))}>Download everything, {size(missing.reduce((sum, p) => sum + p.bytes * (1 - p.have / p.of), 0))}</Button>}
            {problem && <p role="alert" className="mt-4 text-bad">{problem === 'full' ? 'This device is out of space. What was downloaded is kept.' : 'The download stopped. Check your connection and try again. What was downloaded is kept.'}</p>}
            {unrecorded.length > 0 && <p className="mt-4 text-soft">The other phases aren’t recorded yet.</p>}
          </div>
        </>
      )}
    </>
  );
}

function Phase({ audio: { phase, have, of, bytes }, busy, free, onStop, onRemove }: { audio: PhaseAudio; busy: boolean; free: boolean; onStop: () => void; onRemove: () => void }) {
  const name = phase === WORLD ? 'Conversations, countries and places' : PHASES[phase - 1]!.name;
  const complete = have === of;
  return (
    <li data-phase={phase || undefined} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line py-3">
      <div className="min-w-0 flex-1 basis-56">
        <p>{name}<span className="block text-small text-soft tabular-nums">{complete ? `Ready offline, ${size(bytes)}` : have || busy ? `${have} of ${of} recordings, ${size(bytes * have / of)} of ${size(bytes)}` : `Not downloaded, ${size(bytes)}`}</span></p>
        {busy && <div className="mt-2 h-1.5 overflow-hidden rounded-[2px] bg-line" role="progressbar" aria-label={`Downloading ${name}`} aria-valuemin={0} aria-valuemax={of} aria-valuenow={have}><div className="h-full bg-accent" style={{ width: `${(have / of) * 100}%` }} /></div>}
      </div>
      {busy ? <Button look="quiet" onClick={onStop}>Stop</Button>
        : complete ? <Button look="quiet" onClick={onRemove}>Remove<span className="sr-only"> {name} recordings</span></Button>
        : <Button look="quiet" disabled={!free} onClick={() => void download([phase])}>Download<span className="sr-only"> {name}</span></Button>}
    </li>
  );
}
