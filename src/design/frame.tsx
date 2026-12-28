import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Tilde } from './Tilde.tsx';

/** A page with nothing on it but the task: a slim bar above, the work, and its actions below. */
export function Frame({ phase, leaveTo, leave, progress, label, children, wide = false }: {
  phase: number; leaveTo: string; leave: string; label: string; children: ReactNode;
  /** How many parts there are, how many are behind you, and which one you are in. */
  progress?: { parts: number; at: number };
  /** For pictures. Text keeps its own shorter lines. */
  wide?: boolean;
}) {
  const parts = Array.from({ length: progress?.parts ?? 0 }, (_, i) => i);
  return (
    <div data-phase={phase} className="flex min-h-dvh flex-col">
      <header data-sky={phase} className="relative isolate overflow-hidden pt-[env(safe-area-inset-top)] text-on-field" style={{ viewTransitionName: 'field' }}>
        <img src={`${import.meta.env.BASE_URL}skies/sky-${phase}.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover object-[50%_32%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgb(8_18_48/.34)]" />
        <div className={`mx-auto flex min-h-14 w-full items-center gap-4 safe-x ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>
          <Link to={leaveTo} viewTransition className="-ml-2 inline-flex min-h-11 items-center px-2 font-semibold underline-offset-4 hover:underline">{leave}</Link>
          <p className="ml-auto text-on-field-soft">{label}</p>
          {progress && (
            <div className="w-32 sm:w-44" style={{ viewTransitionName: 'tilde' }}>
              <Tilde days={parts} done={new Set(parts.slice(0, progress.at))} current={progress.at} />
            </div>
          )}
        </div>
      </header>
      <main className={`mx-auto w-full flex-1 safe-x pt-8 pb-36 ${wide ? 'max-w-6xl' : 'max-w-3xl sm:pt-12'}`}>{children}</main>
    </div>
  );
}

/** The buttons for the current step, always within reach of a thumb. */
export const Actions = ({ children, wide = false }: { children: ReactNode; wide?: boolean }) => (
  <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)]">
    <div className={`mx-auto flex min-h-18 w-full flex-wrap items-center justify-end gap-3 safe-x py-3 ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>{children}</div>
  </div>
);

/** The heading of one step. Takes focus, so keyboards and screen readers start at the top of the new step. */
export function StepTitle({ children, className = 'text-title wide font-semibold', focus = true, id, lang }: { children: ReactNode; className?: string; focus?: boolean; id?: string; lang?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    scrollTo(0, 0);
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return <h1 ref={ref} id={id} lang={lang} tabIndex={-1} className={className}>{children}</h1>;
}
