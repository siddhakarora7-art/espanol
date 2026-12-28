import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useParams } from 'react-router';
import { usePreferences, useStillness, useStudyTime } from '../../app/hooks.ts';
import { NotFound } from '../../app/Problems.tsx';
import { useWorld } from '../../app/world.ts';
import { phaseOf, WORLD } from '../../content/phases.ts';
import { Button, ButtonLink, PlayButton } from '../../design/controls.tsx';
import { Actions, Frame, Opening, StepTitle } from '../../design/frame.tsx';
import { Es } from '../../design/Text.tsx';
import { NextButton } from '../../exercises/Exercise.tsx';
import { pronounce } from '../../language/pronounce.ts';
import { audio, clipUrl } from '../../services/audio.ts';
import { saveExplored } from '../../services/record.ts';
import type { Scene, SceneObject } from '../../world/scene.ts';
import stills from '../../world/drawn/stills.json';
import { planOf } from '../day/outline.ts';
import { Line } from '../lesson/pages.tsx';
import { Early } from './Early.tsx';

const Flat = lazy(() => import('./drawings/Flat.tsx'));
const Deep = lazy(() => import('./drawings/Deep.tsx'));

export function ScenePage() {
  const { scene: id } = useParams();
  const world = useWorld();
  useStudyTime();
  const scene = world?.scenes.find((s) => s.id === id);
  useEffect(() => { if (scene) document.title = `${scene.title.en} | ESPAÑOL`; }, [scene]);
  useEffect(() => () => audio.stop(), []);
  if (!world) return <p className="p-8 text-soft">Opening the door</p>;
  if (!scene) return <NotFound />;
  const talk = world.talks.find((t) => t.id === scene.talk)!;
  return (
    <Frame phase={phaseOf(scene.day)} leaveTo="/world" leave="Leave" label="Place" wide>
      <Opening>
        <div className="flex flex-wrap items-baseline gap-x-5"><p className="h-big">{scene.title.en}</p><StepTitle lang="es" className="voice-es text-[clamp(2.2rem,1.6rem+2.5vw,3.6rem)]! outline-none">{scene.title.es}</StepTitle></div>
        <p className="mt-3 max-w-prose leading-snug">{scene.setting}</p>
      </Opening>
      <Early key={scene.id} day={scene.day} what="This place"><Visit scene={scene} talk={{ id: talk.id, name: talk.title.en }} /></Early>
    </Frame>
  );
}

type Mode = 'look' | 'find' | 'found';

function Visit({ scene, talk }: { scene: Scene; talk: { id: string; name: string } }) {
  const [mode, setMode] = useState<Mode>('look');
  const [picked, setPicked] = useState<string>();
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState<string>();
  const [right, setRight] = useState(0);
  const [failed, setFailed] = useState(false);
  const { speed } = usePreferences();
  const task = scene.tasks[at]!;
  const target = scene.objects.find((o) => o.id === task.find)!;
  const object = scene.objects.find((o) => o.id === picked);
  const solved = mode === 'find' && first !== undefined;
  const src = (es: string) => clipUrl(WORLD, scene.voice, es);
  const ask = clipUrl(WORLD, scene.asks, task.es);

  useEffect(() => { if (mode === 'find') void audio.play(ask, speed, { quiet: true }); }, [mode, ask]);

  const pick = (o: SceneObject) => {
    if (mode === 'look') {
      setPicked(o.id);
      setSeen(new Set([...seen, o.id]));
      void audio.play(src(o.es), speed, { quiet: true, say: o.es });
      return;
    }
    if (mode === 'found' || solved) return;
    // One answer for each request. Then you see what it was.
    setFirst(o.id);
    if (o.id === task.find) setRight(right + 1);
    saveExplored(`scene:${task.id}`, planOf(scene.day), o.id === task.find, o.es).catch(() => setFailed(true));
  };
  const next = () => {
    setFirst(undefined);
    if (at + 1 < scene.tasks.length) setAt(at + 1);
    else setMode('found');
  };
  const find = () => { audio.stop(); setPicked(undefined); setFirst(undefined); setAt(0); setRight(0); setMode('find'); };
  const look = () => { setMode('look'); setPicked(undefined); };

  return (
    <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Picture
        scene={scene} note={mode === 'look' ? object && <><Es className="font-bold">{object.es}</Es> {object.en}</> : mode === 'find' ? solved ? <><Es className="font-bold">{target.es}</Es> {target.en}</> : <Es className="font-bold">{task.es}</Es> : undefined} near={mode === 'look' ? picked : solved ? task.find : undefined} onPick={pick}
        mark={(o) => mode === 'look' ? (o.id === picked ? 'chosen' : seen.has(o.id) ? 'seen' : 'new') : solved ? (o.id === task.find ? 'right' : o.id === first ? 'wrong' : 'new') : 'new'}
      />
      <section aria-label={mode === 'look' ? 'What you’re looking at' : 'What to find'} className="min-h-56">
        {mode === 'look' && (object
          ? (
            <div key={object.id} className="arrive">
              <p role="status"><Es className="text-title! leading-tight font-bold">{object.es}</Es><span className="block text-lead">{object.en}</span></p>
              <div className="mt-3 flex items-center gap-3"><PlayButton src={src(object.es)} text={object.es} /><p className="font-ipa text-soft"><span className="sr-only">Sounds like </span>/{pronounce(object.es).ipa}/</p></div>
              <div className="panel mt-5 px-4 py-4"><Line src={src(object.example.es)} es={object.example.es} en={object.example.en} tap /></div>
            </div>
          )
          : <p className="max-w-prose text-lead">Press anything with a dot to hear its name. When you’ve looked around, see if you can find what people ask for.</p>)}
        {mode === 'look' && <p className="mt-6 text-soft">{seen.size} of {scene.objects.length} things looked at</p>}

        {mode === 'find' && (
          <div key={task.id} className="arrive">
            <p className="text-soft">{task.who} asks, {at + 1} of {scene.tasks.length}</p>
            <div className="mt-2 grid grid-cols-[2.75rem_1fr] items-center gap-x-4"><PlayButton src={ask} text={task.es} hidden={!solved} /><Es className="text-lead! leading-snug font-bold">{task.es}</Es></div>
            {!solved && <p className="mt-4 text-soft">Press what they mean in the picture.</p>}
            {solved && (
              <div role="status" className={`mt-5 arrive rounded-card px-5 py-4 ${first === task.find ? 'bg-good/12' : 'bg-bad/12'}`}>
                <p className={`font-semibold ${first === task.find ? 'text-good' : 'text-bad'}`}>{first === task.find ? 'Right' : 'Not quite'}: <Es>{target.es}</Es>, {target.en}</p>
                <p className="mt-1 text-soft">{task.en}</p>
                <p className="mt-2">{task.why}</p>
              </div>
            )}
          </div>
        )}
        {mode === 'found' && (
          <div role="status" className="arrive">
            <p className="h-mid">{right === scene.tasks.length ? 'You found everything' : `${right} of ${scene.tasks.length} at the first try`}</p>
            <p className="mt-2 max-w-prose">Now talk to someone here: {talk.name.charAt(0).toLowerCase() + talk.name.slice(1)}.</p>
          </div>
        )}
        {failed && <p role="alert" className="mt-4 text-bad">This answer couldn’t be saved. You can carry on, but it won’t count.</p>}
      </section>
      <Actions wide>
        {mode === 'look' && <Button onClick={find}>Find what people ask for</Button>}
        {mode === 'find' && <Button look="quiet" onClick={look}>Look around again</Button>}
        {solved && <NextButton key={at} onClick={next}>{at + 1 < scene.tasks.length ? 'Next' : 'Finish'}</NextButton>}
        {mode === 'found' && <><Button look="quiet" onClick={look}>Look around</Button>{right < scene.tasks.length && <Button look="quiet" onClick={find}>Find them again</Button>}<ButtonLink to={`/talk/${talk.id}`}>Go to the conversation</ButtonLink></>}
      </Actions>
    </div>
  );
}

type Mark = 'new' | 'seen' | 'chosen' | 'right' | 'wrong';
const DOT: Record<Mark, string> = {
  new: 'size-4 border-3 border-[#fff] bg-[#0008]', seen: 'size-4 border-3 border-[#fff] bg-[#fff]', chosen: 'size-6 border-4 border-[#fff] bg-accent',
  right: 'size-7 border-4 border-[#fff] bg-[#1d6b3b]', wrong: 'size-6 border-4 border-[#fff] bg-[#a92a1b]',
};

/** The picture and its dots. On a phone it stays large and slides sideways, so the dots never crowd. */
function Picture({ scene, note, near, mark, onPick }: { scene: Scene; note: ReactNode; near: string | undefined; mark: (o: SceneObject) => Mark; onPick: (o: SceneObject) => void }) {
  const [turn, setTurn] = useState(0);
  const [flat, setFlat] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const still = useStillness();
  const dots = useRef(new Map<string, HTMLElement>());
  const slide = useRef<HTMLDivElement>(null);
  const deep = scene.deep && !flat;
  const placed = (scene.deep ? (stills as Record<string, Record<string, number[]>>)[scene.id] : undefined) ?? {};

  // Starts in the middle, and slides to whatever has just been chosen.
  useEffect(() => { const s = slide.current!; s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2; }, []);
  useEffect(() => { if (near) dots.current.get(near)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' }); }, [near]);

  return (
    <div className="min-w-0">
      <div className="relative">
      <div ref={slide} className="-mx-5 overflow-x-auto overflow-y-hidden overscroll-x-contain sm:mx-0" tabIndex={-1}>
        <div data-picture className="relative aspect-8/5 w-full min-w-[44rem] overflow-hidden bg-raised sm:rounded-card">
          {/* The still picture shows at once, and stays if 3D isn't available. */}
          {scene.deep && !(deep && drawn) && <img src={`${import.meta.env.BASE_URL}scenes/${scene.id}.webp`} alt="" className="absolute inset-0 size-full" />}
          <Fallback key={String(flat)} onFail={() => setFlat(true)}>
            <Suspense fallback={null}>
              {scene.deep ? deep && <Deep id={scene.id} objects={scene.objects} dots={dots} turn={turn} near={near} still={still} onReady={() => setDrawn(true)} onFail={() => { setDrawn(false); setFlat(true); }} /> : <Flat id={scene.id} />}
            </Suspense>
          </Fallback>
          <Dots scene={scene} dots={dots} placed={placed} mark={mark} onPick={onPick} moving={deep} />
        </div>
      </div>
      {/* On a phone the details are further down, so the picture says the main thing itself. */}
      {note && <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit max-w-[92%] rounded-control border border-ink/15 bg-ground/80 px-3 py-1.5 text-center backdrop-blur-md lg:hidden">{note}</p>}
      </div>
      {deep && drawn && (
        <label className="mt-3 flex min-h-11 items-center gap-4 text-soft">Look left or right
          <input type="range" min={-1} max={1} step={0.05} value={turn} onChange={(e) => setTurn(Number(e.target.value))} className="h-11 max-w-80 flex-1 accent-[var(--accent)]" />
        </label>
      )}
      {scene.deep && flat && <p className="mt-3 text-soft">This device can’t show the place in 3D, so here’s a picture of it. Everything else works the same.</p>}
    </div>
  );
}

function Dots({ scene, dots, placed, mark, onPick, moving }: { scene: Scene; dots: RefObject<Map<string, HTMLElement>>; placed: Record<string, number[]>; mark: (o: SceneObject) => Mark; onPick: (o: SceneObject) => void; moving: boolean }) {
  return (
    <ul className="contents" aria-label="Things to look at">
      {scene.objects.map((o) => {
        const [x, y] = scene.deep ? placed[o.id] ?? [0.5, 0.5] : o.at;
        const m = mark(o);
        return (
          <li key={o.id} className="contents">
            <button
              type="button" lang="es" data-object={o.id} aria-pressed={m === 'chosen'} onClick={() => onPick(o)}
              ref={(el) => {
                if (!el) { dots.current.delete(o.id); return; }
                dots.current.set(o.id, el);
                // In 3D the drawing moves them. Until then they wait where the still picture has them.
                if (!moving || !el.style.left) { el.style.left = `${x! * 100}%`; el.style.top = `${y! * 100}%`; }
              }}
              className="absolute grid size-10 -translate-1/2 place-items-center rounded-full outline-offset-0 focus-visible:outline-4 focus-visible:outline-[#fff]"
            >
              <span className={`rounded-full shadow-[0_0_0_2px_rgb(0_0_0/.55)] transition-[width,height] ${DOT[m]}`} /><span className="sr-only">{o.es}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Falls back to the still picture if the drawing can't be loaded or shown. */
class Fallback extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch() { this.props.onFail(); }
  override render() { return this.state.failed ? null : this.props.children; }
}
