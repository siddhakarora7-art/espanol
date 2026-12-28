import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { Tilde } from './Tilde.tsx';

/** Places in the frame that a step can fill from wherever it is: the sky above, and the bar below. */
const Slots = createContext<{ sky: HTMLElement | null; bar: HTMLElement | null }>({ sky: null, bar: null });

/** A page with nothing on it but the task: a strip of the phase's sky, the work on its sheet, and its actions within reach. */
export function Frame({ phase, leaveTo, leave, progress, label, children, wide = false }: {
  phase: number; leaveTo: string; leave: string; label: string; children: ReactNode;
  /** How many parts there are, how many are behind you, and which one you are in. */
  progress?: { parts: number; at: number };
  /** For pictures. Text keeps its own shorter lines. */
  wide?: boolean;
}) {
  const parts = Array.from({ length: progress?.parts ?? 0 }, (_, i) => i);
  const [sky, setSky] = useState<HTMLElement | null>(null), [bar, setBar] = useState<HTMLElement | null>(null);
  const width = wide ? 'max-w-6xl' : 'max-w-3xl';
  return (
    <div data-phase={phase} className="flex min-h-dvh flex-col">
      <header data-sky={phase} className="group relative isolate overflow-hidden pt-[env(safe-area-inset-top)] pb-(--radius-sheet) text-on-field" style={{ viewTransitionName: 'field' }}>
        {/* It holds still here: lessons are for the words, and a moving picture would use the battery all hour. */}
        <img src={`${import.meta.env.BASE_URL}skies/sky-${phase}.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover object-[50%_16%] group-has-[[data-opening]]:object-[50%_66%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(12_18_78/calc(var(--shade)+.18)),rgb(24_18_88/calc(var(--shade)+.3)))]" />
        <div className={`mx-auto flex min-h-16 w-full items-center gap-4 safe-x ${width}`}>
          <Link to={leaveTo} viewTransition className="springy -ml-2 inline-flex min-h-11 items-center rounded-full bg-[rgb(12_16_60/.46)] px-5 font-semibold ring-1 ring-[#fff]/25 hover:bg-[rgb(12_16_60/.62)]">{leave}</Link>
          <p className="ml-auto">{label}</p>
          {progress && (
            <div className="w-32 sm:w-44" style={{ viewTransitionName: 'tilde' }}>
              <Tilde days={parts} done={new Set(parts.slice(0, progress.at))} current={progress.at} />
            </div>
          )}
        </div>
        <div ref={setSky} className={`mx-auto w-full safe-x empty:hidden pt-6 pb-10 sm:pt-10 sm:pb-12 ${width}`} />
      </header>
      <main data-sheet className={`relative z-[1] -mt-(--radius-sheet) flex-1 rounded-t-sheet bg-ground`}>
        <Slots.Provider value={{ sky, bar }}><div className={`mx-auto w-full safe-x pt-9 pb-44 sm:pt-12 ${width}`}>{children}</div></Slots.Provider>
      </main>
      <footer ref={setBar} />
    </div>
  );
}

/** Lifts a step's title up into the sky. */
export function Opening({ children }: { children: ReactNode }) {
  const { sky } = useContext(Slots);
  return sky && createPortal(<div data-opening className="focus-in [text-shadow:0_1px_20px_rgb(14_14_70/.5)]">{children}</div>, sky);
}

/** The buttons for the current step, floating within reach of a thumb. */
export function Actions({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { bar } = useContext(Slots);
  return bar && createPortal(
    <div data-bar className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(transparent,var(--ground)_72%)] px-3 pt-10 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className={`mx-auto flex w-full justify-end ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <div className="glass-sheet pointer-events-auto flex min-h-16 w-full flex-wrap items-center justify-end gap-2.5 rounded-[2.1rem] p-2 has-[>:only-child]:w-fit">{children}</div>
      </div>
    </div>, bar,
  );
}

/** The heading of one step. Takes focus, so keyboards and screen readers start at the top of the new step. */
export function StepTitle({ children, className = 'h-mid', focus = true, id, lang }: { children: ReactNode; className?: string; focus?: boolean; id?: string; lang?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    scrollTo(0, 0);
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return <h1 ref={ref} id={id} lang={lang} tabIndex={-1} className={className}>{children}</h1>;
}
