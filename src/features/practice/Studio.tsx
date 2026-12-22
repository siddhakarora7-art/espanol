import { useLiveQuery } from 'dexie-react-hooks';
import { Suspense, use, useEffect, useRef, useState } from 'react';
import { useCourse, usePlayback } from '../../app/hooks.ts';
import { MAIN, type Voice } from '../../content/clip-id.ts';
import type { DayLesson } from '../../content/schema.ts';
import { Button, ButtonLink, Choice, PlayButton } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import { TapText } from '../../design/TapText.tsx';
import { Es, PageHeading } from '../../design/Text.tsx';
import { audio, clipUrl } from '../../services/audio.ts';
import { db, type Recording } from '../../services/db.ts';
import { isWritten, loadLesson } from '../../services/lessons.ts';
import { preferences } from '../../services/preferences.ts';
import { planOf } from '../day/outline.ts';
import { Speak, useClip, WordByWord } from '../speaking/Speak.tsx';

const H2 = 'text-title wide font-semibold';

export function Studio() {
  const { progress, status } = useCourse();
  const days = progress.filter((p) => p.step && isWritten(p.day)).map((p) => p.day).sort((a, b) => a - b);
  const [picked, setPicked] = useState<number>();
  const day = picked ?? days.at(-1);
  return (
    <div className="column safe-x pt-12 pb-16">
      <PageHeading title="Speaking" className="text-head wide font-bold">Speaking</PageHeading>
      <p className="mt-4 max-w-prose text-soft">Record yourself, compare, repeat. You judge how you sound. Judging pronunciation reliably would mean sending your voice to an outside service, so this app doesn’t try.</p>
      {day === undefined
        ? status !== 'loading' && <><p className="mt-8 text-lead">Lines and conversations appear here once you’ve started a lesson.</p><ButtonLink to="/" className="mt-5">Go to Today</ButtonLink></>
        : (
          <>
            <label className="mt-8 block"><span className="block font-semibold">Practise from</span>
              <select value={day} onChange={(e) => setPicked(Number(e.target.value))} className="mt-3 min-h-12 w-full max-w-md rounded-control border border-soft bg-ground px-3">
                {days.map((d) => <option key={d} value={d}>Day {d}: {planOf(d).title.en}</option>)}
              </select>
            </label>
            <Suspense fallback={<p className="mt-8 text-soft">Loading the lines</p>}><FromDay key={day} day={day} /></Suspense>
          </>
        )}
      <Recordings />
    </div>
  );
}

function FromDay({ day }: { day: number }) {
  const lesson = use(loadLesson(day));
  const lines = [...lesson.speaking.drills.map((d, i) => ({ id: `drill-${i}`, ...d })), ...lesson.realLife.phrases.map((p, i) => ({ id: `phrase-${i}`, ...p }))];
  const [open, setOpen] = useState<string>();
  return (
    <>
      <section aria-labelledby="lines" className="mt-12">
        <h2 id="lines" className={H2}>Say a line</h2>
        <ul className="mt-5 border-t border-line">
          {lines.map((line) => {
            const src = clipUrl(day, MAIN, line.es);
            return (
              <li key={line.id} className="border-b border-line py-3">
                <div className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-x-4">
                  <PlayButton src={src} text={line.es} />
                  <div className="leading-snug"><TapText es={line.es} className="text-lead!" /><p className="text-soft">{line.en}</p></div>
                  <button type="button" aria-expanded={open === line.id} onClick={() => setOpen(open === line.id ? undefined : line.id)} className="min-h-11 px-1 underline underline-offset-4">{open === line.id ? 'Close' : 'Practise'}<span className="sr-only"> <span lang="es">{line.es}</span></span></button>
                </div>
                {open === line.id && <div className="pb-3 pl-[3.75rem]"><WordByWord es={line.es} /><Speak day={day} id={line.id} es={line.es} reference={src} /></div>}
              </li>
            );
          })}
        </ul>
      </section>
      <TakePart day={day} listening={lesson.listening} />
    </>
  );
}

/** The recording plays everyone but you. On your lines it waits. */
function TakePart({ day, listening }: { day: number; listening: DayLesson['listening'] }) {
  const { lines, cast, title } = listening;
  const people = Object.keys(cast);
  const [part, setPart] = useState(people.at(-1)!);
  const [help, setHelp] = useState<'both' | 'english'>('both');
  const [at, setAt] = useState<number>();
  const playback = usePlayback();
  const run = useRef(0);
  useEffect(() => () => { run.current++; }, []);

  const go = (i: number) => {
    const mine = ++run.current;
    audio.stop();
    if (i >= lines.length) { setAt(lines.length); return; }
    setAt(i);
    const line = lines[i]!;
    if (line.who === part) return;
    void audio.play(clipUrl(day, cast[line.who] as Voice, line.es), preferences.get().speed, { onEnd: () => setTimeout(() => { if (run.current === mine) go(i + 1); }, 300) });
  };
  const stop = () => { run.current++; audio.stop(); setAt(undefined); };
  const line = at === undefined ? undefined : lines[at];
  return (
    <section aria-labelledby="part" className="mt-14">
      <h2 id="part" className={H2}>Take a part</h2>
      <p className="mt-4 font-semibold">{title}</p>
      <p className="max-w-prose">{listening.setting}</p>
      {at === undefined
        ? (
          <>
            <div className="mt-6 flex flex-wrap gap-x-10 gap-y-6">
              <Choice name="part" legend="You are" options={people.map((p) => ({ value: p, label: p }))} value={part} onChange={setPart} />
              <Choice name="help" legend="On your lines, show" options={[{ value: 'both', label: 'Spanish and English' }, { value: 'english', label: 'English only' }]} value={help} onChange={setHelp} />
            </div>
            <Button className="mt-6" onClick={() => go(0)}><Icon name="play" className="size-5" />Start the conversation</Button>
          </>
        ) : (
          <div className="mt-6 border-l-4 border-accent pl-4">
            <div role="status">
              {line
                ? <>
                    <p className="text-soft">{line.who === part ? 'You say' : `${line.who} says`}, line {at + 1} of {lines.length}</p>
                    {(line.who !== part || help === 'both') && <p className="mt-1"><Es className="text-title! font-bold">{line.es}</Es></p>}
                    <p className="mt-1 text-lead">{line.en}</p>
                  </>
                : <p className="text-lead">That’s the end of the conversation.</p>}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {line && (line.who === part || playback.status === 'failed') && <Button onClick={() => go(at + 1)}>{line.who === part ? 'I’ve said it' : 'Skip this line'}</Button>}
              {line?.who === part && <PlayButton src={clipUrl(day, cast[part] as Voice, line.es)} text="your line" size="size-12" />}
              {!line && <Button onClick={() => go(0)}>Again</Button>}
              <Button look="quiet" onClick={stop}>{line ? 'Stop' : 'Choose another part'}</Button>
            </div>
          </div>
        )}
    </section>
  );
}

function Recordings() {
  const list = useLiveQuery(() => db.recordings.orderBy('at').reverse().toArray().catch((): Recording[] => []));
  const [sure, setSure] = useState(false);
  if (!list?.length) return null;
  const size = list.reduce((sum, r) => sum + r.bytes.byteLength, 0) / 1e6;
  return (
    <section aria-labelledby="recordings" className="mt-14">
      <h2 id="recordings" className={H2}>Your recordings</h2>
      <p className="mt-3 max-w-prose text-soft">The latest take of each line, kept only on this device. {list.length} {list.length === 1 ? 'recording takes' : 'recordings take'} up {size < 0.1 ? 'less than 0.1' : size.toFixed(1)} MB.</p>
      <ul className="mt-5 border-t border-line">{list.map((r) => <Row key={r.key} recording={r} />)}</ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {sure
          ? <><p>Delete all of them? This can’t be undone.</p><Button onClick={() => { void db.recordings.clear().catch(() => {}); setSure(false); }}>Delete all</Button><Button look="quiet" onClick={() => setSure(false)}>Keep them</Button></>
          : <Button look="quiet" onClick={() => setSure(true)}>Delete all recordings</Button>}
      </div>
    </section>
  );
}

function Row({ recording: r }: { recording: Recording }) {
  const src = useClip(r);
  return (
    <li className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-x-4 border-b border-line py-2.5">
      {src && <PlayButton src={src} text={`your recording, Day ${r.day}`} />}
      <p className="leading-snug">{r.key.includes(':respond') ? r.es : <Es className="text-lead!">{r.es}</Es>}<span className="block text-small text-soft">Day {r.day}, {new Date(r.at).toLocaleDateString('en', { day: 'numeric', month: 'long' })}</span></p>
      <button type="button" onClick={() => void db.recordings.delete(r.key).catch(() => {})} className="min-h-11 px-1 text-soft underline underline-offset-4">Delete<span className="sr-only"> this recording</span></button>
    </li>
  );
}
