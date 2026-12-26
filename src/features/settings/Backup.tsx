import { useLiveQuery } from 'dexie-react-hooks';
import { useRef, useState } from 'react';
import { useCourse, usePreferences } from '../../app/hooks.ts';
import { Button, ButtonLink, Choice } from '../../design/controls.tsx';
import * as backup from '../../services/backup.ts';
import type { Backup } from '../../services/backup-file.ts';
import { db, type RestorePoint } from '../../services/db.ts';

const date = (at: number, withTime = false) => new Date(at).toLocaleString('en', { day: 'numeric', month: 'long', year: 'numeric', ...(withTime && { hour: 'numeric', minute: '2-digit' }) });
export const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))}\u00a0kB` : `${Math.round(bytes / 1e6)}\u00a0MB`);
const several = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** When you last saved a copy, and what you have done since. */
export function LastBackup() {
  const { backedUpAt } = usePreferences();
  const since = useLiveQuery(() => db.attempts.where('at').above(backedUpAt).count().catch(() => 0), [backedUpAt]);
  if (since === undefined) return <p>&nbsp;</p>;
  if (!backedUpAt) return <p>{since ? 'You haven’t saved a backup on this device yet.' : 'There’s nothing to back up yet.'}</p>;
  return <p>Last backup: {date(backedUpAt)}. {since ? `You’ve given ${several(since, 'answer')} since then.` : 'You haven’t answered anything since.'}</p>;
}

type Saving = { step: 'working' | 'cancelled' | 'failed' } | { step: 'ready' | 'saved'; file: File };

export function SaveBackup() {
  const [saving, setSaving] = useState<Saving>();
  const [voice, setVoice] = useState(false);
  const recordings = useLiveQuery(async () => {
    let count = 0, bytes = 0;
    try { await db.recordings.each((r) => { count++; bytes += r.bytes.byteLength; }); } catch { /* With nothing readable there is nothing to offer. */ }
    return { count, bytes };
  });
  const give = async (file: File) => {
    const result = await backup.saveFile(file);
    setSaving(result === 'cancelled' ? { step: 'cancelled' } : { step: result === 'saved' ? 'saved' : 'ready', file });
  };
  const save = async () => {
    setSaving({ step: 'working' });
    try { await give(await backup.makeBackup(voice)); } catch { setSaving({ step: 'failed' }); }
  };
  return (
    <div>
      <p className="mb-3 max-w-prose">A backup is one file with your progress, answers, notes and settings. Keep it somewhere safe, or use it to move to another device. Devices don’t sync, so a backup is the only way to carry your progress over.</p>
      <LastBackup />
      {!!recordings?.count && (
        <label className="mt-4 flex min-h-11 max-w-prose cursor-pointer items-center gap-3">
          <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="size-5 shrink-0 accent-[var(--accent)]" />
          Include {several(recordings.count, 'voice recording')}, about {size(recordings.bytes * 4 / 3)}
        </label>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        {saving?.step === 'ready'
          ? <Button onClick={() => void give(saving.file)}>Save the file</Button>
          : <Button onClick={() => void save()} disabled={saving?.step === 'working'}>Save a backup</Button>}
        <p role="status" className="max-w-prose text-soft">
          {saving?.step === 'working' && 'Preparing the file'}
          {saving?.step === 'ready' && `The file is ready, ${size(saving.file.size)}.`}
          {saving?.step === 'saved' && `${saving.file.name}, ${size(saving.file.size)}. Check that it’s where you expect.`}
          {saving?.step === 'cancelled' && 'Nothing was saved.'}
          {saving?.step === 'failed' && 'The backup couldn’t be made. Your progress hasn’t changed.'}
        </p>
      </div>
    </div>
  );
}

const PROBLEM = {
  'not-a-backup': 'That isn’t an ESPAÑOL backup. Choose a file whose name starts with “espanol-”.',
  damaged: 'That backup is damaged or incomplete, so nothing was changed. Try another copy of it.',
  newer: 'That backup comes from a newer version of ESPAÑOL. Close every ESPAÑOL window, open it again, then try once more.',
  failed: 'The backup couldn’t be restored, and nothing was changed. This device may be out of space.',
};
type Opened = { file: Backup; there: backup.Contents; here: backup.Contents };

export function RestoreBackup() {
  const input = useRef<HTMLInputElement>(null);
  const [opened, setOpened] = useState<Opened>();
  const [how, setHow] = useState<'combine' | 'replace'>('combine');
  const [result, setResult] = useState<keyof typeof PROBLEM | 'working' | 'done'>();
  const { next } = useCourse();

  const open = async (picked: File) => {
    setOpened(undefined);
    setResult(undefined);
    setHow('combine');
    try {
      const file = await backup.openBackup(picked);
      setOpened({ file, there: backup.contentsOf(file.rows), here: await backup.contentsHere() });
    } catch (e) {
      setResult((e as { problem?: keyof typeof PROBLEM }).problem ?? 'failed');
    }
  };
  const restore = async ({ file, here }: Opened) => {
    setResult('working');
    try {
      await backup.restore(file, backup.isEmpty(here) ? 'replace' : how);
      setOpened(undefined);
      setResult('done');
    } catch { setResult('failed'); }
  };

  return (
    <div className="border-t border-line pt-6">
      <h3 className="font-semibold">Restore a backup</h3>
      <p className="mt-1 max-w-prose text-soft">You’ll see what’s in the file before anything changes.</p>
      <input ref={input} type="file" accept=".json,application/json" aria-label="Backup file" hidden onChange={(e) => { const [picked] = e.target.files ?? []; e.target.value = ''; if (picked) void open(picked); }} />
      {!opened && <Button look="quiet" className="mt-4" onClick={() => input.current?.click()}>Choose a file</Button>}
      {opened && <Preview {...opened} how={how} setHow={setHow} busy={result === 'working'} onRestore={() => void restore(opened)} onCancel={() => { setOpened(undefined); setResult(undefined); }} />}
      {result && result !== 'working' && result !== 'done' && <p role="alert" className="mt-4 max-w-prose text-bad">{PROBLEM[result]}</p>}
      <div role="status">
        {result === 'done' && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p>Restored. {next ? `Day ${next} is next.` : 'All 120 days are done.'}</p>
            <ButtonLink to="/" look="quiet">Go to Today</ButtonLink>
          </div>
        )}
      </div>
    </div>
  );
}

function Preview({ file, there, here, how, setHow, busy, onRestore, onCancel }: Opened & {
  how: 'combine' | 'replace'; setHow: (how: 'combine' | 'replace') => void; busy: boolean; onRestore: () => void; onCancel: () => void;
}) {
  const fresh = backup.isEmpty(here);
  const lines: [string, number | undefined, number | undefined][] = [
    ['Days finished', there.days, here.days], ['Answers', there.answers, here.answers], ['Words met', there.words, here.words],
    ['Notes and texts', there.notes, here.notes], ['Voice recordings', there.recordings, here.recordings],
  ];
  return (
    <div className="mt-5 max-w-xl border-l-4 border-accent pl-5">
      <p className="font-semibold">Backup from {date(file.savedAt, true)}</p>
      <table className="mt-3 w-full text-left tabular-nums">
        <thead><tr className="border-b border-soft"><td /><th scope="col" className="py-1.5 pr-4 font-semibold">In the file</th>{!fresh && <th scope="col" className="py-1.5 font-semibold">On this device</th>}</tr></thead>
        <tbody>{lines.map(([name, a, b]) => <tr key={name} className="border-b border-line"><th scope="row" className="py-1.5 pr-4 font-normal">{name}</th><td className="py-1.5 pr-4">{a ?? 'Not included'}</td>{!fresh && <td className="py-1.5">{b}</td>}</tr>)}</tbody>
      </table>
      {file.skipped > 0 && <p className="mt-4 text-bad">{several(file.skipped, 'entry', 'entries')} in the file can’t be read and will be left out.</p>}
      {!fresh && (
        <div className="mt-5">
          <Choice name="how" legend="What should happen to what’s here?" value={how} onChange={setHow} options={[{ value: 'combine', label: 'Combine them' }, { value: 'replace', label: 'Replace it' }]} />
          <p className="mt-3 text-soft">
            {how === 'combine' ? 'Adds the file to what’s here, and counts nothing twice. If both have a note for the same day, the newer one stays.' : 'Removes what’s here and uses the file instead.'}
            {how === 'replace' && there.recordings === undefined && ' Your voice recordings stay, because the file has none.'} You can undo this afterwards.
          </p>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={onRestore} disabled={busy}>{fresh || how === 'combine' ? 'Restore' : 'Replace and restore'}</Button>
        <Button look="quiet" onClick={onCancel} disabled={busy}>Cancel</Button>
      </div>
    </div>
  );
}

const BEFORE: Record<RestorePoint['before'], string> = { restore: 'Before you restored a backup', undo: 'Before you went back', update: 'Before an app update' };

/** The copies that were taken automatically before a big change. */
export function RestorePoints() {
  const points = useLiveQuery(() => db.restorePoints.reverse().toArray().catch((): RestorePoint[] => []));
  const [result, setResult] = useState<'done' | 'failed'>();
  if (!points?.length) return null;
  const back = (id: number) => backup.goBackTo(id).then(() => setResult('done'), () => setResult('failed'));
  return (
    <div className="border-t border-line pt-6">
      <h3 className="font-semibold">Undo</h3>
      <p className="mt-1 max-w-prose text-soft">A copy of your progress is kept before each big change. The last three stay here.</p>
      <ul className="mt-3 max-w-xl border-t border-line">
        {points.map((p) => {
          const { days, answers } = backup.contentsOf(p.rows);
          return (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line py-3">
              <p>{BEFORE[p.before]}<span className="block text-small text-soft">{date(p.at, true)}: {several(days, 'day')} finished, {several(answers, 'answer')}</span></p>
              <Button look="quiet" onClick={() => void back(p.id!)}>Go back to this<span className="sr-only">, {date(p.at, true)}</span></Button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-3">{result === 'done' ? 'Done. What you had a moment ago is now at the top of the list.' : result === 'failed' ? 'That didn’t work, and nothing was changed.' : ''}</p>
    </div>
  );
}
