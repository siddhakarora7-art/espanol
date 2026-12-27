import { useState } from 'react';
import { lab } from '../../../content/lab.ts';
import { SECOND } from '../../content/clip-id.ts';
import { WORLD } from '../../content/phases.ts';
import { Choice } from '../../design/controls.tsx';
import { clipUrl } from '../../services/audio.ts';
import { Line } from '../lesson/pages.tsx';
import { Questions } from '../world/Questions.tsx';
import { Part } from './Lab.tsx';

export const heard = (es: string) => clipUrl(WORLD, SECOND, es);

export function SerEstar() {
  const [word, setWord] = useState('listo');
  const pair = lab.pairs.find((p) => p.word === word)!;
  return (
    <>
      <p className="mt-3 max-w-prose text-lead"><strong>Ser</strong> says what something is. <strong>Estar</strong> says where it is, or what state it’s in.</p>
      <Part title="The same word, twice">
        <p className="mb-5 max-w-prose">With some adjectives, changing the verb changes the meaning.</p>
        <Choice name="word" legend="Adjective" value={word} onChange={setWord} options={lab.pairs.map((p) => ({ value: p.word, label: p.word }))} />
        <div className="mt-7 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {([['Ser: what it’s like', pair.ser], ['Estar: how it is now', pair.estar]] as const).map(([name, line]) => (
            <div key={name} className="border-l-4 border-accent pl-5"><h3 className="mb-3 font-semibold">{name}</h3><Line src={heard(line.es)} es={line.es} en={line.en} /></div>
          ))}
        </div>
      </Part>
      <Part title="Which one?">
        <Questions
          praise="Including the party, which catches almost everyone." retry="Read the reasons once more, then try again. Nothing here is scored."
          list={lab.serEstar.map((g) => ({ id: g.id, es: g.es, question: g.en, options: g.options, answer: g.options.indexOf(g.answer), why: g.why, say: { es: g.es.replace('___', g.answer), src: heard(g.es.replace('___', g.answer)) } }))}
        />
      </Part>
    </>
  );
}
