import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { usePreferences, useStudyTime } from '../../app/hooks.ts';
import { useJourney, useWorld } from '../../app/world.ts';
import { NotFound } from '../../app/Problems.tsx';
import { phaseOf, WORLD } from '../../content/phases.ts';
import { Button, ButtonLink, PlayButton } from '../../design/controls.tsx';
import { Actions, Frame, StepTitle } from '../../design/frame.tsx';
import { TapText } from '../../design/TapText.tsx';
import { Es } from '../../design/Text.tsx';
import { audio, clipUrl } from '../../services/audio.ts';
import { saveTalk } from '../../services/record.ts';
import { after, better, follow, NEW, type Ending, type Reply, type Talk, type TalkState, type Turn } from '../../world/talk.ts';
import { useSequence } from '../lesson/Dialogue.tsx';
import { Early } from './Early.tsx';

/** One line as it was said. Yours remember what else you could have said. */
interface Said { who: string; es: string; en: string; src: string; reply?: Reply; turn?: Turn }

const YOU = 'You';

/** Everything said from here until it's your turn again, or until it's over. */
function hear(talk: Talk, from: string, state: TalkState): { said: Said[]; turn?: Turn; ending?: Ending } {
  const said: Said[] = [];
  const add = (lines: Turn['lines']) => { for (const l of lines) said.push({ ...l, src: clipUrl(WORLD, talk.cast[l.who]!, l.es) }); };
  for (let at = from; ;) {
    const ending = talk.endings[at];
    if (ending) { add(ending.lines); return { said, ending }; }
    const turn = talk.turns[at]!;
    add(turn.lines);
    if (turn.replies.length) return { said, turn };
    at = follow(turn.routes, state);
  }
}

export function TalkPage() {
  const { talk: id } = useParams();
  const world = useWorld();
  const [round, setRound] = useState(0);
  const [begun, setBegun] = useState(false);
  useStudyTime(undefined, begun);
  const talk = world?.talks.find((t) => t.id === id);
  useEffect(() => { if (talk) document.title = `${talk.title.en} | ESPAÑOL`; }, [talk]);
  useEffect(() => () => audio.stop(), []);
  if (!world) return <p className="p-8 text-soft">Setting the scene</p>;
  if (!talk) return <NotFound />;
  return (
    <Frame phase={phaseOf(talk.day)} leaveTo="/world" leave="Leave" label="Conversation">
      {begun
        ? <Play key={round} talk={talk} again={() => { audio.stop(); setRound(round + 1); }} />
        : <Before talk={talk} begin={() => setBegun(true)} />}
    </Frame>
  );
}

function Before({ talk: t, begin }: { talk: Talk; begin: () => void }) {
  return (
    <>
      <StepTitle lang="es" className="font-es text-head font-extrabold">{t.title.es}</StepTitle>
      <p className="mt-2 text-title">{t.title.en}</p>
      <p className="mt-6 max-w-prose text-lead">{t.setting}</p>
      <p className="mt-3 max-w-prose text-lead">{t.goal}</p>
      <div className="mt-10">
        <Early key={t.id} day={t.day} what="This conversation">
          <h2 className="text-lead font-semibold">How it works</h2>
          <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 marker:text-accent">
            <li>Listen, then choose what to say. Say it aloud before you press it.</li>
            <li>Every choice is remembered. There are {Object.keys(t.endings).length} ways this can end.</li>
            <li>Tap any word to look it up. You can also show a whole line in English, but try without first.</li>
          </ul>
          <Actions><Button onClick={begin}>Start talking</Button></Actions>
        </Early>
      </div>
    </>
  );
}

function Play({ talk, again }: { talk: Talk; again: () => void }) {
  const first = useMemo(() => hear(talk, talk.start, NEW), [talk]);
  const [said, setSaid] = useState(first.said);
  const [turn, setTurn] = useState(first.turn);
  const [ending, setEnding] = useState<Ending>();
  const [state, setState] = useState(NEW);
  /** The lines whose English you asked for, and the turns whose replies you did. */
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  /** The first line that is new since you last spoke. */
  const [fresh, setFresh] = useState(0);
  const [over, setOver] = useState(false);
  const { at, failed, play } = useSequence(said.map((s) => s.src));
  const script = useRef<HTMLOListElement>(null);
  const saved = useRef(false);
  const [lost, setLost] = useState(false);

  // Whenever something new is said, play it and bring it into view.
  useEffect(() => {
    play(fresh);
    if (fresh) script.current?.children[fresh]?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [fresh]);

  const show = (key: string) => setShown(new Set([...shown, key]));
  const say = (reply: Reply) => {
    const now = after(state, reply);
    const next = hear(talk, follow(reply.routes, now), now);
    const mine: Said = { who: YOU, es: reply.es, en: reply.en, src: clipUrl(WORLD, talk.you, reply.es), reply, turn: turn! };
    const all = [...said, mine, ...next.said];
    setFresh(said.length);
    setSaid(all);
    setState(now);
    setTurn(next.turn);
    setEnding(next.ending);
    if (next.ending && !saved.current) {
      saved.current = true;
      const replies = all.flatMap((s) => s.reply ?? []);
      const sum = (of: 'polite' | 'clear') => replies.reduce((n, r) => n + r[of], 0);
      saveTalk({ talk: talk.id, ending: next.ending.id, hints: shown.size, replies: replies.length, polite: sum('polite'), clear: sum('clear') }).catch(() => setLost(true));
    }
  };

  if (ending && over) return <After talk={talk} ending={ending} said={said} hints={shown.size} lost={lost} again={again} />;
  return (
    <>
      <StepTitle className="sr-only">{talk.title.en}</StepTitle>
      {/* Set like a play: who speaks on the left, what they say beside it. */}
      <ol ref={script} aria-label="What’s been said" aria-live="polite">
        {said.map((s, i) => {
          const me = s.who === YOU;
          const key = String(i);
          return (
            <li key={i} className={`arrive grid scroll-mt-6 grid-cols-[2.75rem_1fr] gap-x-4 py-3 sm:grid-cols-[7rem_2.75rem_1fr] ${me ? 'my-2 border-l-4 border-accent pl-4' : ''}`}>
              <p className={`col-start-2 text-small sm:col-start-1 sm:self-center sm:text-body ${me ? 'font-semibold text-accent' : 'text-soft'}`}>{s.who}</p>
              <div className="col-start-1 row-start-2 sm:col-start-2 sm:row-start-1"><PlayButton src={s.src} text={s.es} /></div>
              <div className="col-start-2 self-center sm:col-start-3">
                <TapText es={s.es} glosses={talk.glosses} className={`text-lead! ${i === at ? 'font-bold' : ''}`} />
                {shown.has(key) ? <p className="text-soft">{s.en}</p>
                  : !me && <button type="button" onClick={() => show(key)} className="inline-flex min-h-8 items-center text-small text-soft underline decoration-line underline-offset-4 hover:text-ink">Show in English<span className="sr-only">: <span lang="es">{s.es}</span></span></button>}
              </div>
            </li>
          );
        })}
      </ol>
      {failed && <p role="alert" className="mt-3 text-bad">{navigator.onLine ? 'The recording won’t play, but you can read along.' : 'This recording isn’t downloaded. You can read along, or connect to hear it.'}</p>}
      {turn && <Choices key={said.length} talk={talk} turn={turn} english={shown.has(turn.id + said.length)} onEnglish={() => show(turn.id + said.length)} onSay={say} />}
      {ending && <Actions><Button onClick={() => { audio.stop(); setOver(true); }}>See how it went</Button></Actions>}
    </>
  );
}

const plain = (s: string) => s.toLowerCase();

function Choices({ talk, turn, english, onEnglish, onSay }: { talk: Talk; turn: Turn; english: boolean; onEnglish: () => void; onSay: (reply: Reply) => void }) {
  const said = turn.replies.map((r) => ` ${plain(r.es).replace(/[^\p{L}]+/gu, ' ')} `).join('');
  const words = Object.entries(talk.glosses).filter(([es]) => said.includes(` ${plain(es)} `));
  return (
    <section aria-labelledby="choose" className="arrive mt-6 border-t border-soft pt-5">
      <h2 id="choose" className="font-semibold">What do you say?</h2>
      <ul className="mt-3 space-y-2">
        {turn.replies.map((r) => (
          <li key={r.id} className="grid grid-cols-[2.75rem_1fr] items-center gap-x-3">
            <PlayButton src={clipUrl(WORLD, talk.you, r.es)} text={r.es} />
            <button type="button" onClick={() => onSay(r)} className="min-h-14 rounded-control border border-soft px-4 py-2 text-left leading-snug hover:border-accent hover:bg-raised">
              <Es className="text-lead!">{r.es}</Es>
              {english && <span className="block text-soft">{r.en}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-soft">
        {!english && <button type="button" onClick={onEnglish} className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:text-ink">Show these in English</button>}
        {words.length > 0 && <p className="max-w-prose">{words.map(([es, en], i) => <span key={es}>{i > 0 && ', '}<Es className="font-bold text-ink">{es}</Es> {en}</span>)}</p>}
      </div>
    </section>
  );
}

const OUTCOME = { great: 'It went very well', fine: 'You got there', rough: 'It didn’t go to plan' } as const;

/** Compares with how many replies there were, because some conversations are longer than others. */
const manner = (sum: number, replies: number) => (sum >= replies * 0.5 ? 'very' : sum >= replies * 0.2 ? 'mostly' : sum >= 0 ? 'neither' : 'not');
const POLITE = { very: 'You came across as warm and polite.', mostly: 'You came across as polite.', neither: 'You were neither rude nor especially polite.', not: 'Some of what you said sounded curt.' };

function After({ talk, ending, said, hints, lost, again }: { talk: Talk; ending: Ending; said: Said[]; hints: number; lost: boolean; again: () => void }) {
  const { speed } = usePreferences();
  const found = useJourney();
  const mine = said.filter((s) => s.reply);
  const polite = mine.reduce((n, s) => n + s.reply!.polite, 0);
  const unclear = mine.filter((s) => s.reply!.clear < 0).length;
  const seen = found?.journey.endings.get(talk.id)?.size ?? 1, all = Object.keys(talk.endings).length;
  const earned = ending.outcome === 'great' && hints === 0;
  return (
    <>
      <p className="text-soft">{OUTCOME[ending.outcome]}</p>
      <StepTitle className="mt-1 text-head wide font-bold">{ending.title}</StepTitle>
      <p className="mt-4 max-w-prose text-lead">{ending.text}</p>
      <p className="mt-4 max-w-prose">{POLITE[manner(polite, mine.length)]} {unclear ? `${unclear === 1 ? 'One reply' : `${unclear} replies`} left them guessing.` : 'They always knew what you meant.'}</p>
      {earned
        ? <p className="mt-4 max-w-prose border-l-4 border-accent pl-4 font-semibold">You did it without translating a line. Badge: {talk.ability}.</p>
        : <p className="mt-4 max-w-prose text-soft">{hints ? `You translated ${hints === 1 ? 'one line' : `${hints} lines`}.` : 'You didn’t translate a single line.'} There’s a badge for a great ending without translating any.</p>}
      <p className="mt-4 text-soft">You’ve found {seen} of {all} endings.</p>
      {lost && <p role="alert" className="mt-4 text-bad">This conversation couldn’t be saved. Check that your device has free space.</p>}

      <h2 className="mt-12 text-title wide font-semibold">What you said</h2>
      <ol className="mt-4 border-t border-line">
        {mine.map((s, i) => {
          const instead = better(s.turn!, s.reply!);
          return (
            <li key={i} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-line py-4">
              <PlayButton src={s.src} text={s.es} />
              <div>
                <p className="leading-snug"><Es className="text-lead! font-bold">{s.es}</Es><span className="block text-soft">{s.en}</span></p>
                <p className="mt-2 max-w-prose">{s.reply!.note}</p>
                {instead && (
                  <p className="mt-2 max-w-prose">Better here: <button type="button" onClick={() => void audio.play(clipUrl(WORLD, talk.you, instead.es), speed)} className="text-left underline decoration-soft underline-offset-4"><Es className="font-bold">{instead.es}</Es></button> {instead.en}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Actions>
        <ButtonLink look="quiet" to="/world">Back to World</ButtonLink>
        <Button onClick={again}>{seen < all ? 'Try for another ending' : 'Have it again'}</Button>
      </Actions>
    </>
  );
}
