import type { ReactNode } from 'react';
import { ButtonLink } from '../../design/controls.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { MotionChoice, ProtectProgress, SoundCheck, ThemeChoice } from './controls.tsx';

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-x-12 gap-y-5 border-t border-line py-10 lg:grid-cols-[16rem_1fr]">
    <h2 id={id} className="text-title wide font-semibold">{title}</h2>
    <div className="space-y-8">{children}</div>
  </section>
);

export const Settings = () => (
  <div className="column safe-x pt-12 pb-16">
    <PageHeading title="Settings" className="mb-10 text-head wide font-bold">Settings</PageHeading>
    <Section id="sound" title="Sound"><SoundCheck /></Section>
    <Section id="look" title="Look"><ThemeChoice /><MotionChoice /></Section>
    <Section id="progress" title="Your progress">
      <p className="max-w-prose">Your progress is kept in this browser, on this device. There’s no account, and nothing syncs to your other devices.</p>
      <ProtectProgress />
    </Section>
    <Section id="about" title="About">
      <p className="max-w-prose">The recordings are synthetic voices from Mexico and Spain, made with Piper. The lessons haven’t been checked by a native speaker yet.</p>
      <ButtonLink to="/welcome" look="quiet">See the introduction again</ButtonLink>
    </Section>
  </div>
);
