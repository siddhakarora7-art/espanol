import { motion } from 'motion/react-sync';
import type { ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useInstall, useStillness } from '../../app/hooks.ts';
import { PHASES } from '../../content/phases.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Field } from '../../design/Field.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { stroke, TILDE } from '../../design/tilde.ts';
import { isApple } from '../../services/install.ts';
import { preferences } from '../../services/preferences.ts';
import { ProtectProgress, SoundCheck, ThemeChoice } from '../settings/controls.tsx';
import { InstallApp } from '../settings/device.tsx';

export function Welcome() {
  const { step: text = '1' } = useParams();
  const step = Number(text);
  // Where the installed app starts empty, installing comes before anything worth keeping.
  const pages = isApple(useInstall()) ? [Expect, Install, Prepare, Keep] : [Expect, Prepare, Keep];
  const last = pages.length + 1;
  if (!/^\d$/.test(text) || step < 1 || step > last) return <Navigate to="/welcome" replace />;
  if (step === 1) return <Cover />;
  const Shown = pages[step - 2]!;
  return (
    <main data-phase="1" className="column safe-x flex min-h-dvh flex-col pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Route />
      <div className="flex-1 pt-8 pb-10"><Shown key={step} /></div>
      <Steps step={step} last={last} />
    </main>
  );
}

/** The tilde of the name, before it becomes the route. */
function Cover() {
  const still = useStillness();
  return (
    <main>
      <Field phase={1} className="flex min-h-dvh flex-col">
        <div className="column safe-x @container flex flex-1 flex-col justify-center py-10">
          <PageHeading title="ESPAÑOL" lang="es" className="font-es text-[min(23.2cqw,17rem)] whitespace-nowrap leading-none font-extrabold tracking-[-0.02em]">
            <span className="sr-only">ESPAÑOL</span>
            <span aria-hidden="true" className="inline-block pt-[0.22em]">
              ESPA
              <span className="relative ml-[0.035em] inline-block">
                N
                <span className="absolute inset-x-[-14%] top-[-0.1em]" style={{ viewTransitionName: 'tilde' }}>
                  <motion.svg
                    viewBox={`0 0 ${TILDE.width} ${TILDE.height}`} className="block w-full"
                    initial={still ? false : { clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }}
                    transition={{ duration: 0.9, delay: 0.25, ease: [0.45, 0, 0.2, 1] }}
                  >
                    <path d={stroke(0, 1, 1.15)} fill="currentColor" />
                  </motion.svg>
                </span>
              </span>
              OL
            </span>
          </PageHeading>
          <p className="mt-8 max-w-[34ch] text-title">120 days of Spanish, about an hour at a time. Miss a week or a month, and it’ll be right where you left it.</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
            <ButtonLink to="/welcome/2" look="field">Get started</ButtonLink>
            <Link to="/settings/backup" viewTransition className="inline-flex min-h-11 items-center underline underline-offset-4">Restore a backup</Link>
          </div>
        </div>
      </Field>
    </main>
  );
}

/** All 120 days in one stroke, a sixth for each phase. */
const Route = () => (
  <svg viewBox={`0 0 ${TILDE.width} ${TILDE.height}`} aria-hidden="true" className="block w-full max-w-2xl" style={{ viewTransitionName: 'tilde' }}>
    {PHASES.map(({ phase }, i) => (
      <path key={phase} data-phase={phase} className="fill-swatch" d={stroke(i / 6 + (i ? 0.003 : 0), (i + 1) / 6 - 0.003)} />
    ))}
  </svg>
);

const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <PageHeading title={title} className="max-w-[18ch] text-head wide font-bold">{title}</PageHeading>
    <div className="mt-6 max-w-prose space-y-6">{children}</div>
  </>
);

const Expect = () => (
  <Page title="What 120 hours can do">
    <p className="text-lead">You’ll be able to get by in everyday Spanish. You won’t be fluent, and the app won’t pretend you are.</p>
    <dl className="border-t border-line">
      {[
        ['Reading and listening', 'Everyday texts and clear speech, and some harder pieces by the end. Around level A2.'],
        ['Speaking and writing', 'Simple conversations and messages about familiar things. A solid A1, and much of A2.'],
        ['Advanced grammar', 'You’ll meet it and practise it in the last 40 days. Mastering it takes longer.'],
      ].map(([skill, result]) => (
        <div key={skill} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[13rem_1fr]">
          <dt className="font-semibold">{skill}</dt>
          <dd className="text-soft">{result}</dd>
        </div>
      ))}
    </dl>
    <p className="text-soft">A1 and A2 are the first two of six levels on the European scale for languages. These are typical results for this many hours, not a promise.</p>
  </Page>
);

const Install = () => (
  <Page title="Install it before you start">
    <InstallApp />
  </Page>
);

const Prepare = () => (
  <Page title="Check your sound">
    <p className="text-lead">Every lesson has recordings. Press play and make sure you can hear this one.</p>
    <SoundCheck />
    <ThemeChoice />
  </Page>
);

const Keep = () => (
  <Page title="Where your progress lives">
    <p className="text-lead">It’s saved in this browser, on this device. There’s no account, and it won’t appear on your other devices.</p>
    <ProtectProgress />
    <p>Save a backup in Settings now and then. It’s one file, and it can bring everything back here or on another device.</p>
    <p className="text-soft">Lessons work offline. Their recordings download by themselves while the app is open, about 50 MB to begin with and 30 MB for each later phase. You can turn that off in Settings.</p>
  </Page>
);

function Steps({ step, last }: { step: number; last: number }) {
  const navigate = useNavigate();
  const finish = () => {
    preferences.set({ welcomed: true, safetySeen: true });
    void navigate('/', { replace: true, viewTransition: true });
  };
  return (
    <nav aria-label="Introduction" className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
      <ButtonLink look="quiet" to={step === 2 ? '/welcome' : `/welcome/${step - 1}`}>Back</ButtonLink>
      <p className="text-soft max-sm:order-last max-sm:w-full">Step {step - 1} of {last - 1}</p>
      {step < last
        ? <ButtonLink className="ml-auto" to={`/welcome/${step + 1}`}>Next</ButtonLink>
        : <Button className="ml-auto" onClick={finish}>Go to Today</Button>}
    </nav>
  );
}
