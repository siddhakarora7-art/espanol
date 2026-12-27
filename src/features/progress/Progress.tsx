import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useCourse, useSummary } from '../../app/hooks.ts';
import { PHASES, phaseOf } from '../../content/phases.ts';
import { ColumnChart, GrowthChart } from '../../design/charts.tsx';
import { ButtonLink } from '../../design/controls.tsx';
import { PageHeading } from '../../design/Text.tsx';
import { Tilde } from '../../design/Tilde.tsx';
import { COURSE_DAYS, daysOfPhase } from '../../engine/course.ts';
import type { Status } from '../../engine/skills.ts';
import type { Summary } from '../../engine/summary.ts';
import { conceptName, KIND, planOf } from '../day/outline.ts';
import { LastBackup } from '../settings/Backup.tsx';
import { SKILL_NAMES } from '../lesson/Scores.tsx';
import { Badges, Level } from './Badges.tsx';
import { advice } from './NextUp.tsx';

const STATUS: Record<Status, string> = { mastered: 'Mastered', developing: 'Developing', 'not-shown': 'Not yet shown' };

export function duration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}${minutes % 60 ? ` ${minutes % 60} min` : ''}`;
}

export const Section = ({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) => (
  <section aria-labelledby={id} className="grid gap-x-12 gap-y-6 border-t border-line py-10 lg:grid-cols-[16rem_1fr]">
    <div><h2 id={id} className="text-title wide font-semibold">{title}</h2>{intro && <p className="mt-3 max-w-prose text-soft">{intro}</p>}</div>
    <div className="min-w-0">{children}</div>
  </section>
);

export function ProgressPage() {
  const { status, done } = useCourse();
  const summary = useSummary();
  return (
    <div className="column safe-x pt-12 pb-16">
      <PageHeading title="Progress" className="text-head wide font-bold">Progress</PageHeading>
      {summary ? <Report summary={summary} done={done} /> : <p className="mt-6 text-soft">{status === 'failed' ? 'This browser window can’t save progress, so there’s nothing to show.' : 'Working out your progress'}</p>}
    </div>
  );
}

function Report({ summary: s, done }: { summary: Summary; done: ReadonlySet<number> }) {
  const here = phaseOf(s.next ?? COURSE_DAYS);
  const { why, to, action } = advice(s.recommended);
  const minutes = s.recent.map((d) => Math.round(d.seconds / 60));
  const studied = minutes.filter(Boolean).length;
  return (
    <>
      <p className="mt-4 max-w-prose text-lead">
        {s.next === undefined ? 'You’ve been through all 120 days.' : <>You’re in {PHASES[here - 1]!.name}, and Day {s.next} of {COURSE_DAYS} is next. </>}
        {s.done > 0 && s.next !== undefined && `${s.done} ${s.done === 1 ? 'day is' : 'days are'} done.`}
      </p>
      <ol aria-label="The six phases" className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {PHASES.map((p) => {
          const days = daysOfPhase(p.phase);
          return (
            <li key={p.phase} data-phase={p.phase} className="text-swatch">
              <Tilde days={days} done={done} current={s.next} />
              <p className={`mt-1 text-small ${p.phase === here ? 'font-semibold text-ink' : 'text-soft'}`}>{p.name}<span className="block font-normal text-soft">{days.filter((d) => done.has(d)).length} of 20</span></p>
            </li>
          );
        })}
      </ol>
      <div className="mt-10 mb-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-l-4 border-accent pl-5">
        <div className="max-w-prose"><h2 className="font-semibold">What to do next</h2><p>{why}</p></div>
        {to && <ButtonLink to={to}>{action}</ButtonLink>}
      </div>

      <Level />

      <Section id="skills" title="Skills" intro="Your first tries, up to the last 50 in each skill. Second goes don’t count. A grey bar means too few answers to trust yet. Sounds covers what you know about pronunciation, not how you speak.">
        <dl className="border-t border-line">
          {s.skills.map(({ skill, right, of, status }) => (
            <div key={skill} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 border-b border-line py-3.5 sm:grid-cols-[7rem_1fr_9rem]">
              <dt className="font-semibold">{SKILL_NAMES[skill]}</dt>
              <dd aria-hidden="true" className="order-last col-span-2 h-2.5 overflow-hidden rounded-[2px] bg-line sm:order-none sm:col-span-1"><div className={`h-full ${status === 'not-shown' ? 'bg-soft' : 'bg-accent'}`} style={{ width: of ? `${(right / of) * 100}%` : 0 }} /></dd>
              <dd className="text-right leading-snug"><span className="block font-semibold">{STATUS[status]}</span><span className="text-small text-soft tabular-nums">{of ? `${right} of ${of} right` : 'No answers yet'}</span></dd>
            </div>
          ))}
          <div className="border-b border-line py-3.5">
            <dt className="font-semibold">Speaking, and your own writing</dt>
            <dd className="mt-1 max-w-prose text-soft">
              {s.spoken.total ? `${s.spoken.total} ${s.spoken.total === 1 ? 'recording' : 'recordings'} rated by you, ${s.spoken.clear} of them clear.` : 'No recordings rated yet.'} {s.writings ? `${s.writings} ${s.writings === 1 ? 'text' : 'texts'} written.` : 'No texts written yet.'} The app can’t judge these, so they have no score.
            </dd>
          </div>
        </dl>
        <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer items-center text-soft underline underline-offset-4">What the words mean</summary>
          <dl className="max-w-prose space-y-2 pb-2">
            <div><dt className="inline font-semibold">Not yet shown: </dt><dd className="inline">not yet demonstrated. You’ve given fewer than eight answers, too few to say anything.</dd></div>
            <div><dt className="inline font-semibold">Developing: </dt><dd className="inline">enough answers to see, but not yet steady.</dd></div>
            <div><dt className="inline font-semibold">Mastered: </dt><dd className="inline">at least 17 of your last 20 were right, a week or more apart. In vocabulary, grammar and writing, some of them had to be Spanish you produced yourself. It can be lost again.</dd></div>
          </dl>
        </details>
      </Section>

      <Section id="words" title="Words" intro={<>Learned means recalled on two different days. Retained means still known after three weeks. Recognition cards go by your own rating. <Link to="/practice/words" className="text-ink underline underline-offset-4">See your words</Link></>}>
        <p className="mb-7 text-lead"><strong className="font-semibold">{s.words.learned} learned</strong> of the {s.words.met} you’ve met. {s.words.retained} retained.</p>
        {s.growth.length > 1
          ? <GrowthChart label="Words met and learned" dates={s.growth.map((g) => g.date)} main={{ name: 'Learned', values: s.growth.map((g) => g.learned) }} context={{ name: 'Met', values: s.growth.map((g) => g.met) }} />
          : <p className="text-soft">The chart starts on your second day of study.</p>}
      </Section>

      <Section id="time" title="Study time" intro="Only counts while you’re active. Days off cost you nothing.">
        <p className="mb-9 text-lead"><strong className="font-semibold">{duration(s.seconds)}</strong> in total{s.done > 0 && `, over ${s.done} finished ${s.done === 1 ? 'day' : 'days'}`}.</p>
        {studied > 0 ? <ColumnChart label="Minutes studied on each of the last 28 days" dates={s.recent.map((d) => d.date)} values={minutes} unit="minutes" name="Minutes" /> : <p className="text-soft">{s.seconds >= 60 ? 'No study in the last four weeks. Everything is where you left it.' : 'The chart starts after your first few minutes.'}</p>}
      </Section>

      <Section id="topics" title="Grammar and usage" intro="Every topic you’ve answered questions on, weakest first.">
        {s.concepts.length
          ? (
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Grammar and usage topics">
              <table className="w-full text-left">
                <thead><tr className="border-b border-soft"><th scope="col" className="py-2 pr-4 font-semibold">Topic</th><th scope="col" className="py-2 pr-4 font-semibold">Right</th><th scope="col" className="py-2 font-semibold">Status</th></tr></thead>
                <tbody>
                  {[...s.concepts].sort((a, b) => a.right / a.of - b.right / b.of || b.of - a.of).map((c) => (
                    <tr key={c.concept} className="border-b border-line">
                      <th scope="row" className="py-1 pr-4 font-normal"><Link to={`/review/${c.concept}`} className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:decoration-ink">{conceptName(c.concept)}</Link></th>
                      <td className="py-1 pr-4 whitespace-nowrap tabular-nums">{c.right} of {c.of}</td>
                      <td className="py-1 whitespace-nowrap">{STATUS[c.status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-soft">Topics appear once you’ve answered questions on them.</p>}
      </Section>

      <Section id="assessments" title="Assessments" intro="A checkpoint every five days, and a final at the end of each phase.">
        {s.assessments.length
          ? <ul className="border-t border-line">{s.assessments.map((a) => (
              <li key={a.id} className="border-b border-line py-3.5">
                <p className="font-semibold">Day {a.day}, {KIND[planOf(a.day).kind].toLowerCase()} <span className="font-normal text-soft">{new Date(a.at).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
                <p className="mt-1 tabular-nums">{a.scores.map((x) => `${SKILL_NAMES[x.skill]} ${x.right} of ${x.of}`).join(', ')}</p>
              </li>
            ))}</ul>
          : <p className="text-soft">Your first checkpoint is on Day 5.</p>}
      </Section>

      <Badges />

      <Section id="backup" title="Backup" intro="All of this exists only in this browser, unless you save a copy.">
        <LastBackup />
        <div className="mt-5"><ButtonLink to="/settings/backup" look="quiet">Go to backups</ButtonLink></div>
      </Section>
    </>
  );
}
