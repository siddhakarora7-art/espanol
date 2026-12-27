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

/** The frame around every page: a bar along the bottom on phones, a rail down the side from 768px. */
export function Layout() {
  const { status, next } = useCourse();
  const { update } = useOffline();
  const { pathname } = useLocation();
  const inDay = pathname.startsWith('/day/');
  // Practice and reading about a country count as study time. Lessons count their own. Looking at settings or statistics does not count.
  useStudyTime(undefined, /^\/(practice|world\/)/.test(pathname));
  return (
    <div data-phase={phaseOf(next ?? COURSE_DAYS)} className="min-h-dvh pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-24">
      <a href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus(); }} className="fixed top-2 left-2 z-20 -translate-y-20 rounded-control bg-ink px-4 py-2 text-ground focus:translate-y-0">
        Skip to content
      </a>
      <nav
        aria-label="Main" style={{ viewTransitionName: 'nav' }}
        className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-24 md:border-t-0 md:border-r md:pt-6"
      >
        <ul className="flex md:flex-col md:gap-2">
          {PLACES.map(({ to, label, icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to} end={to === '/'} viewTransition
                className={({ isActive }) => `flex min-h-17 flex-col items-center justify-center gap-1 text-small max-md:[font-stretch:72%] ${isActive || (inDay && to === '/course') ? 'font-semibold text-accent' : 'text-soft hover:text-ink'}`}
              >
                <Icon name={icon} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {status === 'failed' && (
        <p role="alert" className="border-b border-bad bg-raised py-3 text-body safe-x">
          This browser window can’t save your progress. Private browsing often blocks it, so open ESPAÑOL in a normal window before you start.
        </p>
      )}
      {/* Shown here and not in lessons, so an update never interrupts one. */}
      <div role="status">
        {update && (
          <div className="border-b border-line bg-raised pt-[env(safe-area-inset-top)]">
            <div className="column safe-x flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-4">
              <p>A new version of ESPAÑOL is ready. Your progress stays as it is.</p>
              <Button look="quiet" onClick={acceptUpdate}>Update now</Button>
            </div>
          </div>
        )}
      </div>
      <main id="content" tabIndex={-1} className="outline-none"><Outlet /></main>
      <ScrollRestoration />
    </div>
  );
}
