import type { SkillScore } from '../../engine/summary.ts';

/** Scored "speaking" questions test what you know about pronunciation, not how you sound, so they are called Sounds. */
export const SKILL_NAMES = { vocabulary: 'Vocabulary', grammar: 'Grammar', listening: 'Listening', speaking: 'Sounds', reading: 'Reading', writing: 'Writing' } as const;

/** Right answers out of those given, one row for each skill. */
export const Scores = ({ scores }: { scores: SkillScore[] }) => (
  <dl className="mt-5 border-t border-line">
    {scores.map(({ skill, right, of }) => (
      <div key={skill} className="grid grid-cols-[7rem_1fr_auto] items-center gap-x-4 border-b border-line py-3">
        <dt className="font-semibold">{SKILL_NAMES[skill]}</dt>
        <dd aria-hidden="true" className="h-2.5 overflow-hidden rounded-[2px] bg-line"><div className="h-full bg-accent" style={{ width: `${(right / of) * 100}%` }} /></dd>
        <dd className="tabular-nums">{right} of {of}</dd>
      </div>
    ))}
  </dl>
);
