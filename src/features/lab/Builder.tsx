import { motion } from 'motion/react-sync';
import { useState } from 'react';
import { lab } from '../../../content/lab.ts';
import { useCourse, useVoices } from '../../app/hooks.ts';
import { Button, Choice } from '../../design/controls.tsx';
import { Icon } from '../../design/Icon.tsx';
import { Es } from '../../design/Text.tsx';
import { speech } from '../../services/speech.ts';
import { build, HOW, WHEN, WHO, type How, type When } from '../../world/builder.ts';

const FROM = { present: 16, past: 51, future: 46 } as const;

export function Builder() {
  const [who, setWho] = useState<string>('yo');
  const [action, setAction] = useState('hablar');
  const [when, setWhen] = useState<When>('present');
  const [how, setHow] = useState<How>('yes');
  const [picked, setPicked] = useState<string>();
  const voices = useVoices();
  const { reached } = useCourse();
  const made = build(WHO.find((w) => w.person === who)!, lab.actions.find((a) => a.inf === action)!, when, how);
  const verb = made.parts.find((p) => p.verb)!;
  const part = made.parts.find((p) => p.es === picked) ?? verb;
  return (
    <>
      <p className="mt-3 max-w-prose text-lead">One sentence, {WHO.length * lab.actions.length * WHEN.length * HOW.length} ways to say it. Change one thing at a time, and press any part to see why it’s there.</p>
      <div role="group" aria-label="The sentence" className="mt-8 flex min-h-32 flex-wrap items-center gap-x-1 gap-y-2 border-y border-line py-6" lang="es">
        {how === 'ask' && <Es className="text-head! leading-none text-soft">¿</Es>}
        {made.parts.map((p, i) => (
          <motion.button
            key={p.verb ? 'verb' : p.es} layout="position" type="button" aria-pressed={p === part} onClick={() => setPicked(p.verb ? undefined : p.es)}
            className={`es rounded-control px-2 py-1.5 text-[clamp(1.75rem,6vw,3rem)]! leading-none hover:bg-raised ${p === part ? 'underline decoration-accent decoration-4 underline-offset-8' : ''} ${p.verb ? 'font-extrabold text-accent' : 'font-semibold'}`}
          >{i === 0 ? p.es.charAt(0).toUpperCase() + p.es.slice(1) : p.es}</motion.button>
        ))}
        {how === 'ask' && <Es className="text-head! leading-none text-soft">?</Es>}
      </div>
      <div role="status" className="mt-5 min-h-24 max-w-prose">
        <p className="text-lead">{made.en}</p>
        <p className="mt-2"><Es className="font-bold">{part.es}</Es> {part.why}</p>
        {!reached(FROM[when]) && <p className="mt-2 text-soft">You learn this form on Day {FROM[when]}.</p>}
      </div>
      {voices.length > 0 && <Button look="quiet" className="mt-4" onClick={() => speech.say(made.es)}><Icon name="play" className="size-5" />Hear it from your device</Button>}
      <div className="mt-8 grid gap-7">
        <Choice name="who" legend="Who" value={who} onChange={setWho} options={WHO.map((w) => ({ value: w.person as string, label: w.en }))} />
        <Choice name="what" legend="What" value={action} onChange={setAction} options={lab.actions.map((a) => ({ value: a.inf, label: a.base === 'go' ? `${a.base} ${a.restEn.split(' ')[0]}` : a.base === 'ask' ? 'ask for' : a.base }))} />
        <Choice name="when" legend="When" value={when} onChange={setWhen} options={WHEN.map((w) => ({ value: w.id, label: w.en.charAt(0).toUpperCase() + w.en.slice(1) }))} />
        <Choice name="how" legend="How" value={how} onChange={setHow} options={HOW.map((h) => ({ value: h.id, label: h.en }))} />
      </div>
    </>
  );
}
