import type { ReactNode } from 'react';
import { ButtonLink } from '../../design/controls.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { MotionChoice, ProtectProgress, SoundCheck, ThemeChoice } from './controls.tsx';
import { Reports, VoiceChoice } from './more.tsx';

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-x-12 gap-y-5 border-t border-line py-10 lg:grid-cols-[16rem_1fr]">
    <h2 id={id} className="text-title wide font-semibold">{title}</h2>
    <div className="space-y-8">{children}</div>
  </section>
);

export const Settings = () => (
  <div className="column safe-x pt-12 pb-16">
    <PageHeading title="Settings" className="mb-10 text-head wide font-bold">Settings</PageHeading>
    <Section id="sound" title="Sound"><SoundCheck /><VoiceChoice /></Section>
    <Section id="look" title="Look"><ThemeChoice /><MotionChoice /></Section>
    <Section id="progress" title="Your progress">
      <p className="max-w-prose">Your progress is kept in this browser, on this device. There’s no account, and nothing syncs to your other devices.</p>
      <ProtectProgress />
    </Section>
    <Section id="reports" title="Reported mistakes"><Reports /></Section>
    <Section id="about" title="About">
      <p className="max-w-prose">The recordings are synthetic voices from Mexico and Spain, made with Piper. The lessons haven’t been checked by a native speaker yet.</p>
      <p className="max-w-prose text-soft">
        One of the voices from Spain is based on the <a className="underline underline-offset-4" href="https://datashare.ed.ac.uk/handle/10283/574">Sharvard Corpus</a>, used under <a className="underline underline-offset-4" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
        The typefaces are <a className="underline underline-offset-4" href="./licences/alegreya.txt">Alegreya</a>, <a className="underline underline-offset-4" href="./licences/archivo.txt">Archivo</a> and <a className="underline underline-offset-4" href="./licences/gentium-plus.txt">Gentium Plus</a>, under the Open Font License. <a className="underline underline-offset-4" href="./licences/software.md">Software licences</a>
      </p>
      <ButtonLink to="/welcome" look="quiet">See the introduction again</ButtonLink>
    </Section>
  </div>
);
