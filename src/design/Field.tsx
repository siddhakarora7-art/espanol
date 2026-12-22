import { useEffect, type ReactNode } from 'react';
import { usePreferences } from '../app/hooks.ts';

/** The area of pigment at the top of a page. On phones it also colours the status bar. */
export function Field({ phase, children, className = '' }: { phase: number; children: ReactNode; className?: string }) {
  const { theme } = usePreferences();
  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const root = document.documentElement;
    const field = document.querySelector('[data-field]');
    if (!bar || !field) return;
    bar.content = getComputedStyle(field).getPropertyValue('--field').trim();
    return () => { bar.content = getComputedStyle(root).getPropertyValue('--ground').trim(); };
  }, [phase, theme]);
  return (
    <div data-field data-phase={phase} className={`bg-field text-on-field pt-[env(safe-area-inset-top)] ${className}`} style={{ viewTransitionName: 'field' }}>
      {children}
    </div>
  );
}
