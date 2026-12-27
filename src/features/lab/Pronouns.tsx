import { motion } from 'motion/react-sync';
import { useState } from 'react';
import { lab } from '../../../content/lab.ts';
import { shuffle } from '../../content/hash.ts';
import { Button, Choice, PlayButton } from '../../design/controls.tsx';
import { Questions } from '../world/Questions.tsx';
import { Part } from './Lab.tsx';
import { heard } from './SerEstar.tsx';

/** Pronouns, alone or joined to a verb. */
const PRONOUN = /^(le|lo|se)$/, JOINED = /^(d[aá]r?)(se)?(l[eo])$/i;

function Sentence({ es, name }: { es: string; name: string }) {
  const seen = new Map<string, number>();
  return (
    <div className="flex items-start gap-4">
      <PlayButton src={heard(es)} text={es} />
      <p lang="es" className="sr-only">{es}</p>
      {/* The same sentence in pieces, so that the pronouns can move. */}
      <p lang="es" aria-hidden="true" className="es flex flex-wrap gap-x-[0.28em] text-[clamp(1.6rem,5vw,2.6rem)]! leading-tight font-semibold">
        {es.split(' ').map((word) => {
          const bare = word.replace(/[.¡!]/g, ''), n = (seen.get(bare) ?? 0) + 1;
          seen.set(bare, n);
          const joined = JOINED.exec(bare);
          return (
            <motion.span key={`${name} ${bare} ${n}`} layout="position" className={PRONOUN.test(bare) ? 'font-extrabold text-accent' : ''}>
              {joined ? <>{joined[1]}<span className="font-extrabold text-accent">{joined[2]}{joined[3]}</span>{word.slice(bare.length)}</> : word}
            </motion.span>
          );
        })}
      </p>
    </div>
  );
}

export function Pronouns() {
  const [id, setId] = useState('plain');
  const [thing, setThing] = useState(false);
  const [person, setPerson] = useState(false);
  const frame = lab.frames.find((f) => f.id === id)!;
  const which = thing && person ? 'both' : thing ? 'thing' : person ? 'person' : 'none';
  const why = { none: '“Le” is already there. Spanish likes to announce the person, even when you name them.', thing: '“El café” becomes “lo”. Next to it, “le” turns into “se”, because Spanish never says “le lo”.', person: 'With Mateo gone, “le” does his job alone.', both: 'Both gone. The person comes first, then the thing: “se lo”.' }[which];
  return (
    <>
      <p className="mt-3 max-w-prose text-lead">Small words, strict order. Replace the coffee and Mateo, and watch where their pronouns go.</p>
      <div className="mt-8"><Choice name="frame" legend="Sentence" value={id} onChange={setId} options={lab.frames.map((f) => ({ value: f.id, label: f.name }))} /></div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button look={thing ? 'main' : 'quiet'} aria-pressed={thing} onClick={() => setThing(!thing)}>The coffee is “it”</Button>
        <Button look={person ? 'main' : 'quiet'} aria-pressed={person} onClick={() => setPerson(!person)}>Mateo is “him”</Button>
      </div>
      <div className="mt-8 border-y border-line py-7">
        <Sentence es={frame[which]} name="a" />
        {frame.also && <><p className="my-4 pl-15 text-soft">or</p><Sentence es={frame.also[which]} name="b" /></>}
        <div role="status" className="mt-6 max-w-prose"><p className="text-lead">{frame.en[which]}</p><p className="mt-2">{why}</p><p className="mt-2 font-semibold">{frame.rule}</p></div>
      </div>
      <Part title="Which is right?">
        <Questions
          praise="Even native speakers of English who’ve lived in Spanish for years hesitate over these." retry="Go back to the sentence above and watch the order once more. Nothing here is scored."
          list={lab.pronouns.map((p) => { const options = shuffle(p.options, p.id); return { id: p.id, question: p.en, options, answer: options.indexOf(p.options[0]), why: p.why, say: { es: p.options[0], src: heard(p.options[0]) } }; })}
        />
      </Part>
    </>
  );
}
