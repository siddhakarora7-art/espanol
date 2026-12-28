import { useEffect, useRef, useState, type RefObject } from 'react';
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { phaseOf } from '../content/phases.ts';
import { Icon, type IconName } from '../design/Icon.tsx';
import { COURSE_DAYS } from '../engine/course.ts';
import { Button } from '../design/controls.tsx';
import { acceptUpdate } from '../services/offline.ts';
import { useCourse, useOffline, useStudyTime } from './hooks.ts';

const PLACES: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Today', icon: 'today' },
  { to: '/course', label: 'Course', icon: 'course' },
  { to: '/world', label: 'World', icon: 'world' },
  { to: '/practice', label: 'Practise', icon: 'practise' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

/** Whether the menu is over a sky just now, or over a page. */
function useOnSky(bar: RefObject<HTMLElement | null>, path: string) {
  const [onSky, setOnSky] = useState(true);
  useEffect(() => {
    let waiting = 0;
    const look = () => {
      waiting = 0;
      if (!bar.current) return;
      const box = bar.current.getBoundingClientRect(), middle = box.top + box.height / 2;
      const sky = document.querySelector('[data-field]')?.getBoundingClientRect(), sheet = document.querySelector('[data-sheet]')?.getBoundingClientRect();
      setOnSky(!!sky && sky.top <= middle && sky.bottom > middle && !(sheet && sheet.top <= middle));
    };
    const soon = () => { waiting ||= requestAnimationFrame(look); };
    look();
    // Pages arrive in pieces, so it looks again whenever something changes size.
    const size = new ResizeObserver(soon);
    size.observe(document.body);
    addEventListener('scroll', soon, { passive: true });
    return () => { cancelAnimationFrame(waiting); size.disconnect(); removeEventListener('scroll', soon); };
  }, [path]);
  return onSky;
}

/** The frame around every page. The menu floats over it: at the top on a computer, within reach of a thumb on a phone. */
export function Layout() {
  const bar = useRef<HTMLElement>(null);
  const { status, next } = useCourse();
  const { update } = useOffline();
  const { pathname } = useLocation();
  const inDay = pathname.startsWith('/day/');
  const onSky = useOnSky(bar, pathname);
  // Practice and reading about a country count as study time. Lessons count their own. Looking at settings or statistics does not count.
  useStudyTime(undefined, /^\/(practice|world\/)/.test(pathname));
  return (
    <div data-phase={phaseOf(next ?? COURSE_DAYS)} className="min-h-dvh">
      <a href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus(); }} className="fixed top-3 left-3 z-30 -translate-y-20 rounded-full bg-ink px-5 py-2.5 text-ground focus:translate-y-0">
        Skip to content
      </a>
      <nav
        ref={bar} aria-label="Main" style={{ viewTransitionName: 'nav' }}
        className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-full p-1.5 transition-colors duration-300 md:inset-x-0 md:top-4 md:bottom-auto md:w-fit md:max-w-none ${onSky ? 'glass-deep text-[#fff]' : 'glass-sheet text-ink'}`}
      >
        <ul className="flex">
          {PLACES.map(({ to, label, icon }) => {
            return (
              <li key={to} className="relative flex-1">
                <NavLink
                  to={to} end={to === '/'} viewTransition
                  className={({ isActive }) => { const here = isActive || (inDay && to === '/course'); return `relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-full text-[0.75rem] leading-none transition-colors duration-200 max-md:[font-stretch:78%] md:min-h-11 md:px-5 md:text-body ${here ? `font-semibold ${onSky ? 'bg-[#fff] text-[#0c0d10]' : 'bg-ink text-ground'}` : onSky ? 'hover:bg-[#fff]/18' : 'hover:bg-ink/8'}`; }}
                >
                  <span className="md:hidden"><Icon name={icon} className="size-5.5" /></span>
                  {label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      {status === 'failed' && (
        <p role="alert" className="relative z-10 border-b border-bad bg-raised py-3 text-body safe-x md:pt-20">
          This browser window can’t save your progress. Private browsing often blocks it, so open ESPAÑOL in a normal window before you start.
        </p>
      )}
      {/* Shown here and not in lessons, so an update never interrupts one. */}
      <div role="status">
        {update && (
          <div className="relative z-10 border-b border-line bg-raised pt-[env(safe-area-inset-top)] md:pt-16">
            <div className="column safe-x flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-4">
              <p>A new version of ESPAÑOL is ready. Your progress stays as it is.</p>
              <Button look="quiet" onClick={acceptUpdate}>Update now</Button>
            </div>
          </div>
        )}
      </div>
      <main id="content" tabIndex={-1} className="pb-32 outline-none not-has-[[data-field]]:md:pt-16 has-[[data-sheet]]:pb-0 md:pb-12"><Outlet /></main>
      <ScrollRestoration />
    </div>
  );
}
