import { useState } from 'react';
import { lab, type Clause } from '../../../content/lab.ts';
import { Button, PlayButton } from '../../design/controls.tsx';
import { Es } from '../../design/Text.tsx';
import { stroke } from '../../design/tilde.ts';
import { useSequence } from '../lesson/Dialogue.tsx';
import { heard } from './SerEstar.tsx';

const full = (c: Clause) => c.es.replace('___', c[c.kind]);

/** The story as a picture: what was going on is a long stroke, and what happened is a point on it. */
function Timeline({ told }: { told: Clause[] }) {
  const lines = told.filter((c) => c.kind === 'line').length;
  const points = lab.past.filter((c) => c.kind === 'point');
  return (
    <svg viewBox="0 0 1000 250" role="img" aria-label={`${lines} things in the background, and ${told.length - lines} events so far`} className="mt-6 w-full max-w-4xl">
      <path d={stroke(0, 1, 0.9)} fill="var(--line)" />
      {lines > 0 && <path d={stroke(0, 1, 0.25 + lines * 0.16)} fill="var(--swatch)" />}
      {points.map((c, i) => { const on = told.includes(c), x = 160 + i * 225; return <g key={c.id}><circle cx={x} cy={125 - 72 * Math.sin(2 * Math.PI * (-0.07 + ((x - 30) / 940) * 1.14))} r={on ? 26 : 9} fill={on ? 'var(--ink)' : 'var(--ground)'} stroke="var(--ground)" strokeWidth="6" className="transition-[r] duration-300" />{on && <text x={x} y={132 - 72 * Math.sin(2 * Math.PI * (-0.07 + ((x - 30) / 940) * 1.14))} textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--ground)">{i + 1}</text>}</g>; })}
    </svg>
  );
}

export function Past() {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<Clause['kind']>();
  const clause = lab.past[at];
  const told = lab.past.slice(0, at + (chosen ? 1 : 0));
  const { at: playing, play, stop } = useSequence(lab.past.map((c) => heard(full(c))));
  return (
    <>
      <p className="mt-3 max-w-prose text-lead">Spanish has two past tenses. The imperfect paints what was going on. The preterite says what happened next.</p>
      <Timeline told={told} />
      <p className="max-w-prose text-soft">The stroke is the background. It grows with everything that was going on. The points are events, in order.</p>
      <div className="mt-8 grid gap-x-14 gap-y-8 border-t border-line pt-8 lg:grid-cols-2">
        <section aria-labelledby="choose">
          <h2 id="choose" className="text-title wide font-semibold">{clause ? 'What kind of thing is it?' : 'That’s the whole story'}</h2>
          {clause ? (
            <>
              <p className="mt-1 text-soft">{at + 1} of {lab.past.length}</p>
              <p className="mt-4 text-lead font-semibold">{clause.en}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {([['line', 'It was going on'], ['point', 'It happened']] as const).map(([kind, name]) => <Button key={kind} look={chosen === kind ? 'main' : 'quiet'} aria-pressed={chosen === kind} disabled={chosen !== undefined && chosen !== kind} onClick={() => { if (!chosen) setChosen(kind); }}>{name}</Button>)}
              </div>
              {chosen && (
                <div role="status" className={`mt-6 border-l-4 pl-4 ${chosen === clause.kind ? 'border-good' : 'border-bad'}`}>
                  <p className={`font-semibold ${chosen === clause.kind ? 'text-good' : 'text-bad'}`}>{chosen === clause.kind ? 'Right' : 'Not quite'}: {clause.kind === 'line' ? 'imperfect' : 'preterite'}</p>
                  <div className="mt-2 flex items-center gap-3"><PlayButton src={heard(full(clause))} text={full(clause)} /><Es className="text-lead! font-bold">{full(clause)}</Es></div>
                  <p className="mt-2 max-w-prose">{clause.why}</p>
                  <Button className="mt-4" onClick={() => { setChosen(undefined); setAt(at + 1); }}>{at + 1 < lab.past.length ? 'Go on with the story' : 'Finish the story'}</Button>
                </div>
              )}
            </>
          ) : (
            <><p className="mt-3 max-w-prose">Take away the points and you have a painting. Take away the stroke and you have a list.</p><Button className="mt-5" look="quiet" onClick={() => { stop(); setAt(0); }}>Tell it again</Button></>
          )}
        </section>
        <section aria-labelledby="story">
          <h2 id="story" className="text-title wide font-semibold">The story so far</h2>
          {told.length === 0 ? <p className="mt-3 text-soft">It begins with your first choice.</p> : (
            <>
              <p className="mt-3 text-lead leading-relaxed" lang="es">{told.map((c, i) => <span key={c.id} className={`es ${c.kind === 'point' ? 'font-bold' : ''} ${playing === i ? 'underline decoration-accent decoration-4 underline-offset-4' : ''}`}>{full(c)} </span>)}</p>
              <p className="mt-3 text-soft">{told.map((c) => c.en).join(' ')}</p>
              {!clause && <Button className="mt-5" onClick={() => (playing === undefined ? play(0) : stop())}>{playing === undefined ? 'Hear the story' : 'Stop'}</Button>}
            </>
          )}
        </section>
      </div>
    </>
  );
}
