import { motion, useScroll, useTransform } from 'motion/react-sync';
import { useEffect, useRef, type ReactNode } from 'react';
import { useCourse, usePreferences, useStillness } from '../app/hooks.ts';
import { phaseOf } from '../content/phases.ts';
import { COURSE_DAYS } from '../engine/course.ts';
import { fit, PageHeading } from './Text.tsx';

const picture = (name: string) => `${import.meta.env.BASE_URL}skies/${name}.webp`;

/**
 * The sky you're flying through. Each phase has its own, from dawn over Mexico City to night over Madrid.
 * Its layers move at different speeds as you scroll, and drift by themselves while you don't.
 */
export function Sky({ phase, children, className = '', clouds = false, held = false, tall = false, climb = false }: {
  phase: number; children: ReactNode; className?: string;
  /** Loose clouds, and a bank of them along the bottom. */
  clouds?: boolean;
  /** Stays where it is while the sheet below slides over it. */
  held?: boolean;
  /** Fills the screen by itself. */
  tall?: boolean;
  /** Arrives by climbing up through the clouds. */
  climb?: boolean;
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
  // Once the page has slid over it, there's nothing to see, so nothing moves.
  useEffect(() => {
    const look = () => { const el = ref.current; if (el) el.toggleAttribute('data-covered', scrollY.get() > el.offsetHeight * 0.96); };
    look();
    return scrollY.on('change', look);
  }, [scrollY]);
  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const root = document.documentElement;
    if (!bar) return;
    bar.content = ['#1c4198', '#444f9c', '#1e62c6', '#45408f', '#0a3444', '#070e22'][phase - 1]!;
    return () => { bar.content = getComputedStyle(root).getPropertyValue('--ground').trim(); };
  }, [phase, theme]);
  return (
    <div ref={ref} data-field data-sky={phase} data-phase={phase} className={`relative isolate overflow-hidden ${held ? '[@media(min-height:40rem)]:sticky [@media(min-height:40rem)]:top-0' : ''} ${className}`} style={{ viewTransitionName: 'field' }}>
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 select-none ${climb ? 'climb' : ''}`}>
        {/* Taller than its frame, so the horizon sits low and the words have deep sky behind them. */}
        <motion.div className={`absolute inset-x-0 -top-[9%] ${held && !tall ? 'h-[172%]' : 'h-[142%]'}`} style={y(far)}>
          <img src={picture(`sky-${phase}`)} alt="" fetchPriority="high" className="size-full object-cover object-top [animation:sky-drift_80s_ease-in-out_infinite_alternate]" />
        </motion.div>
        {/* Deepens the sky behind the words. The clouds in front of it keep their light. */}
        <div className="absolute inset-0 bg-[linear-gradient(rgb(8_18_78/var(--shade)),rgb(10_18_80/var(--shade))_60%,rgb(16_18_80/calc(var(--shade)*.12))_88%)]" />
        {clouds && (
          <>
            <motion.div className={`absolute w-[58vw] max-w-[38rem] sm:w-[36vw] ${tall ? 'top-[34%] -right-[16%] sm:-right-[8%]' : 'top-[66%] -right-[24%] sm:top-[42%] sm:-right-[15%]'}`} style={y(middle)}><img src={picture(`cloud-${phase}`)} alt="" className="w-full opacity-90 saturate-[.75] [animation:cloud-drift_46s_ease-in-out_infinite_alternate]" /></motion.div>
            <motion.div className={`absolute w-[40vw] max-w-[25rem] opacity-85 sm:w-[21vw] ${tall ? 'top-[47%] -left-[14%] sm:-left-[7%]' : 'top-[74%] -left-[20%] sm:top-[50%] sm:-left-[8%]'}`} style={y(middle)}><img src={picture(`cloud-${phase}`)} alt="" className="w-full blur-[1.5px] saturate-[.75] [animation:cloud-drift-back_62s_ease-in-out_infinite_alternate]" /></motion.div>
          </>
        )}
        {clouds && <motion.div className={`absolute -inset-x-[8%] -bottom-[20vh] ${climb ? 'part' : ''}`} style={y(near)}><img src={picture(`bank-${phase}`)} alt="" className="h-[52vh] w-full object-cover object-top [animation:cloud-drift_58s_ease-in-out_infinite_alternate]" /></motion.div>}
      </div>
      {/* Always the same element, so nothing inside starts again if the device turns out to need the calmer version. */}
      <motion.div className="h-full pt-[env(safe-area-inset-top)]" style={held && !still ? { y: lift, opacity: fade, filter: blur } : { y: 0, opacity: 1, filter: 'none' }}>{children}</motion.div>
    </div>
  );
}

/** The page itself, sliding up over the sky. */
export const Sheet = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div data-sheet className={`relative z-[1] -mt-(--radius-sheet) rounded-t-sheet bg-ground shadow-[0_-24px_60px_-24px_rgb(6_12_36/.45)] ${className}`}>{children}</div>
);

/** Comes into focus the first time you reach it. */
export function Focus({ children, className = '', wait = 0 }: { children: ReactNode; className?: string; wait?: number }) {
  const still = useStillness();
  const seen = { opacity: 1, y: 0, filter: 'blur(0px)' };
  return (
    <motion.div
      className={className} initial={still ? false : { opacity: 0, y: 34, filter: 'blur(14px)' }} {...(still ? { animate: seen } : { whileInView: seen })}
      viewport={{ once: true, margin: '0px 0px -7% 0px' }} transition={still ? { duration: 0 } : { duration: 0.95, delay: wait, ease: [0.2, 0.95, 0.3, 1] }}
    >{children}</motion.div>
  );
}

/** Words that come into focus one after another. Read aloud as one line. */
export const Words = ({ text, from = 0 }: { text: string; from?: number }) => (
  <>{text.split(' ').map((word, i) => <span key={`${i}${word}`}><span className="focus-in inline-block" style={{ animationDelay: `${from + i * 90}ms` }}>{word}</span>{' '}</span>)}</>
);

/** A page: its name in both languages in the sky, and everything else on a sheet that slides over it. */
export function Page({ title, name = title, es, intro, phase, actions, children, className = '' }: {
  title: string; /** For the browser tab, if it should differ. */ name?: string; es: string; intro?: ReactNode; phase?: number; actions?: ReactNode; children: ReactNode; className?: string;
}) {
  const { next } = useCourse();
  return (
    <>
      <Sky phase={phase ?? phaseOf(next ?? COURSE_DAYS)} clouds held>
        <div className="safe-x flex min-h-[min(31rem,64svh)] flex-col items-center justify-center bg-[radial-gradient(58%_56%_at_50%_58%,rgb(8_18_76/.6),transparent)] pt-20 pb-[calc(var(--radius-sheet)+3.5rem)] text-center md:pt-28">
          <div className="@container w-full max-w-5xl [--most:5.4rem]" style={fit(es.length > title.length ? es : title)}>
            <PageHeading title={name} className="voices voice-en"><Words text={title} /></PageHeading>
            <p lang="es" className="voices voice-es"><Words text={es} from={180} /></p>
          </div>
          {intro && <div className="focus-in mt-5 max-w-xl text-lead leading-snug [text-shadow:0_1px_18px_rgb(8_18_48/.75)]" style={{ animationDelay: '320ms' }}>{intro}</div>}
          {actions && <div className="focus-in mt-7 flex flex-wrap justify-center gap-3" style={{ animationDelay: '420ms' }}>{actions}</div>}
        </div>
      </Sky>
      <Sheet className={`min-h-[60svh] pb-32 md:pb-24 ${className}`}>{children}</Sheet>
    </>
  );
}
