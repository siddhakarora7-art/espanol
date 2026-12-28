import { motion, useScroll, useTransform } from 'motion/react-sync';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePreferences, useStillness } from '../app/hooks.ts';

const picture = (name: string) => `${import.meta.env.BASE_URL}skies/${name}.webp`;

/**
 * The sky you're flying through. Each phase has its own, from dawn over Mexico City to night over Madrid.
 * Its layers move at different speeds as you scroll, and drift by themselves while you don't.
 */
export function Sky({ phase, children, className = '', clouds = false, held = false }: {
  phase: number; children: ReactNode; className?: string;
  /** Loose clouds, and a bank of them along the bottom. */
  clouds?: boolean;
  /** Stays where it is while the sheet below slides over it. */
  held?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStillness();
  const { theme } = usePreferences();
  const { scrollY } = useScroll();
  const far = useTransform(scrollY, [0, 1000], held ? [0, -46] : [0, 130]);
  const middle = useTransform(scrollY, [0, 1000], held ? [0, -190] : [0, 40]);
  const near = useTransform(scrollY, [0, 1000], held ? [0, -430] : [0, -90]);
  const lift = useTransform(scrollY, [0, 420], [0, -70]);
  const fade = useTransform(scrollY, [90, 460], [1, 0]);
  const blur = useTransform(scrollY, [60, 460], ['blur(0px)', 'blur(16px)']);
  const y = (value: typeof far) => (still ? {} : { y: value });
  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const root = document.documentElement;
    if (!bar) return;
    bar.content = ['#1c4198', '#444f9c', '#1e62c6', '#45408f', '#0a3444', '#070e22'][phase - 1]!;
    return () => { bar.content = getComputedStyle(root).getPropertyValue('--ground').trim(); };
  }, [phase, theme]);
  return (
    <div ref={ref} data-field data-sky={phase} data-phase={phase} className={`relative isolate overflow-hidden ${held ? 'sticky top-0' : ''} ${className}`} style={{ viewTransitionName: 'field' }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
        <motion.div className="absolute -inset-y-[7%] inset-x-0" style={y(far)}>
          <img src={picture(`sky-${phase}`)} alt="" fetchPriority="high" className="size-full object-cover object-[50%_50%] [animation:sky-drift_80s_ease-in-out_infinite_alternate]" />
        </motion.div>
        {clouds && (
          <>
            <motion.div className="absolute top-[34%] -right-[16%] w-[58vw] max-w-[38rem] sm:-right-[8%] sm:w-[36vw]" style={y(middle)}><img src={picture(`cloud-${phase}`)} alt="" className="w-full opacity-90 saturate-[.75] [animation:cloud-drift_46s_ease-in-out_infinite_alternate]" /></motion.div>
            <motion.div className="absolute top-[47%] -left-[14%] w-[40vw] max-w-[25rem] opacity-85 sm:-left-[7%] sm:w-[21vw]" style={y(middle)}><img src={picture(`cloud-${phase}`)} alt="" className="w-full blur-[1.5px] saturate-[.75] [animation:cloud-drift-back_62s_ease-in-out_infinite_alternate]" /></motion.div>
          </>
        )}
        {/* Holds the words apart from the light. */}
        <div className={`absolute inset-0 ${clouds ? 'bg-[linear-gradient(rgb(8_18_48/.24),rgb(8_18_48/.2)_38%,transparent_74%)]' : 'bg-[linear-gradient(rgb(8_18_48/.26),rgb(8_18_48/.5))]'}`} />
        {clouds && <motion.div className="absolute -inset-x-[8%] -bottom-[20vh]" style={y(near)}><img src={picture(`bank-${phase}`)} alt="" className="h-[52vh] w-full object-cover object-top [animation:cloud-drift_58s_ease-in-out_infinite_alternate]" /></motion.div>}
      </div>
      {held && !still ? <motion.div className="h-full pt-[env(safe-area-inset-top)]" style={{ y: lift, opacity: fade, filter: blur }}>{children}</motion.div> : <div className="h-full pt-[env(safe-area-inset-top)]">{children}</div>}
    </div>
  );
}

/** The page itself, sliding up over the sky. */
export const Sheet = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div data-sheet className={`relative z-[1] -mt-(--radius-sheet) rounded-t-sheet bg-ground shadow-[0_-24px_60px_-24px_rgb(6_12_36/.45)] ${className}`}>{children}</div>
);

/** Comes into focus the first time you reach it. */
export function Focus({ children, className = '', wait = 0 }: { children: ReactNode; className?: string; wait?: number }) {
  if (useStillness()) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className} initial={{ opacity: 0, y: 34, filter: 'blur(14px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -7% 0px' }} transition={{ duration: 0.95, delay: wait, ease: [0.2, 0.95, 0.3, 1] }}
    >{children}</motion.div>
  );
}

/** Words that come into focus one after another. Read aloud as one line. */
export const Words = ({ text, from = 0 }: { text: string; from?: number }) => (
  <>{text.split(' ').map((word, i) => <span key={`${i}${word}`}><span className="focus-in inline-block" style={{ animationDelay: `${from + i * 90}ms` }}>{word}</span>{' '}</span>)}</>
);
