import { motion } from 'motion/react-sync';
import type { ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useInstall, useStillness } from '../../app/hooks.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Focus, Sheet, Sky, Words } from '../../design/Sky.tsx';
import { fit, PageHeading } from '../../design/Text.tsx';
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
    // The introduction flies through the first skies of the course, one for each step.
    <main data-phase={step - 1} className="flex min-h-dvh flex-col">
      <Shown key={step} phase={step - 1} />
      <Steps step={step} last={last} />
    </main>
  );
}

/** The tilde of the name, before it becomes the route. */
function Cover() {
  const still = useStillness();
  return (
    <main>
      <Sky phase={1} clouds climb className="min-h-dvh">
        <div className="safe-x flex min-h-dvh flex-col items-center justify-center pt-10 pb-[14svh] text-center">
          <div className="@container w-full max-w-6xl">
            <PageHeading title="ESPAÑOL" lang="es" className="text-[min(21.5cqw,15.5rem)] leading-none font-bold tracking-[-0.055em] whitespace-nowrap">
              <span className="sr-only">ESPAÑOL</span>
              <span aria-hidden="true" className="inline-block pt-[0.2em] [text-shadow:0_12px_60px_rgb(8_18_48/.35)]">
                {[...'ESPANOL'].map((letter, i) => (
                  <span key={i} className="focus-in relative inline-block" style={{ animationDelay: `${500 + i * 95}ms` }}>
                    {letter}
                    {letter === 'N' && (
                      <span className="absolute inset-x-[-6%] top-[-0.13em]" style={{ viewTransitionName: 'tilde' }}>
                        <motion.svg
                          viewBox={`0 0 ${TILDE.width} ${TILDE.height}`} className="block w-full"
                          initial={still ? false : { clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }}
                          transition={{ duration: 0.9, delay: 1.7, ease: [0.45, 0, 0.2, 1] }}
                        >
                          <path d={stroke(0, 1, 1.2)} fill="currentColor" />
                        </motion.svg>
                      </span>
                    )}
                  </span>
                ))}
              </span>
            </PageHeading>
          </div>
          <p lang="es" className="voice-es focus-in mt-4 text-[clamp(1.9rem,1.2rem+3vw,3.6rem)]!" style={{ animationDelay: '1350ms' }}>Ciento veinte días.</p>
          <p className="focus-in mt-5 max-w-[42ch] text-lead [text-shadow:0_1px_18px_rgb(8_18_48/.7)]" style={{ animationDelay: '1550ms' }}>120 days of Spanish, about an hour at a time. Miss a week or a month, and it’ll be right where you left it.</p>
          <div className="focus-in mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: '1750ms' }}>
            <ButtonLink to="/welcome/2" look="field" className="min-h-14! px-9! text-lead!">Get started</ButtonLink>
            <ButtonLink to="/settings/backup" look="glass" className="min-h-14! px-8! text-lead!">Restore a backup</ButtonLink>
          </div>
        </div>
      </Sky>
    </main>
  );
}

const Step = ({ phase, title, es, children }: { phase: number; title: string; es: string; children: ReactNode }) => (
  <>
    <Sky phase={phase} clouds held>
      <div className="safe-x flex min-h-[min(30rem,52svh)] flex-col items-center justify-center bg-[radial-gradient(58%_56%_at_50%_58%,rgb(8_18_76/.58),transparent)] pt-14 pb-[calc(var(--radius-sheet)+3rem)] text-center">
        <div className="@container w-full max-w-5xl [--most:4.6rem]" style={fit(es.length > title.length ? es : title)}>
          <PageHeading title={title} className="voices voice-en"><Words text={title} /></PageHeading>
          <p lang="es" className="voices voice-es"><Words text={es} from={180} /></p>
        </div>
      </div>
    </Sky>
    <Sheet className="flex-1 pt-12 pb-40"><Focus className="mx-auto w-full max-w-3xl space-y-7 safe-x">{children}</Focus></Sheet>
  </>
);

const Expect = ({ phase }: { phase: number }) => (
  <Step phase={phase} title="What 120 hours can do" es="¿Hasta dónde llegarás?">
    <p className="text-lead">You’ll be able to get by in everyday Spanish. You won’t be fluent, and the app won’t pretend you are.</p>
    <dl className="rows">
      {[
        ['Reading and listening', 'Everyday texts and clear speech, and some harder pieces by the end. Around level A2.'],
        ['Speaking and writing', 'Simple conversations and messages about familiar things. A solid A1, and much of A2.'],
        ['Advanced grammar', 'You’ll meet it and practise it in the last 40 days. Mastering it takes longer.'],
      ].map(([skill, result]) => (
        <div key={skill} className="grid gap-x-6 py-3.5 sm:grid-cols-[13rem_1fr]">
          <dt className="font-semibold">{skill}</dt>
          <dd className="text-soft">{result}</dd>
        </div>
      ))}
    </dl>
    <p className="text-soft">A1 and A2 are the first two of six levels on the European scale for languages. These are typical results for this many hours, not a promise.</p>
  </Step>
);

const Install = ({ phase }: { phase: number }) => (
  <Step phase={phase} title="Install it before you start" es="Antes de empezar">
    <InstallApp />
  </Step>
);

const Prepare = ({ phase }: { phase: number }) => (
  <Step phase={phase} title="Check your sound" es="¿Se oye bien?">
    <p className="text-lead">Every lesson has recordings. Press play and make sure you can hear this one.</p>
    <SoundCheck />
    <ThemeChoice />
  </Step>
);

const Keep = ({ phase }: { phase: number }) => (
  <Step phase={phase} title="Where your progress lives" es="Dónde vive tu progreso">
    <p className="text-lead">It’s saved in this browser, on this device. There’s no account, and it won’t appear on your other devices.</p>
    <ProtectProgress />
    <p>Save a backup in Settings now and then. It’s one file, and it can bring everything back here or on another device.</p>
    <p className="text-soft">Lessons work offline. Their recordings download by themselves while the app is open, about 50 MB to begin with and 30 MB for each later phase. You can turn that off in Settings.</p>
  </Step>
);

function Steps({ step, last }: { step: number; last: number }) {
  const navigate = useNavigate();
  const finish = () => {
    preferences.set({ welcomed: true, safetySeen: true });
    void navigate('/', { replace: true, viewTransition: true });
  };
  return (
    <nav aria-label="Introduction" className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(transparent,var(--ground)_72%)] px-3 pt-10 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="glass-sheet pointer-events-auto mx-auto flex w-full max-w-3xl items-center gap-3 rounded-[2.1rem] p-2">
      <ButtonLink look="quiet" to={step === 2 ? '/welcome' : `/welcome/${step - 1}`}>Back</ButtonLink>
      <p className="text-soft">Step {step - 1} of {last - 1}</p>
      {step < last
        ? <ButtonLink className="ml-auto" to={`/welcome/${step + 1}`}>Next</ButtonLink>
        : <Button className="ml-auto" onClick={finish}>Go to Today</Button>}
      </div>
    </nav>
  );
}
