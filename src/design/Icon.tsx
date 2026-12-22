import { stroke } from './tilde.ts';

const PATHS = {
  play: 'M7 4v16l13-8z',
  stop: 'M6 6h12v12H6z',
  course: 'M3 4h18v3.2H3zM3 8.6h18v3.2H3zM3 13.2h18v3.2H3zM3 17.8h18V21H3z',
  settings: 'M3 6h8.2a3.3 3.3 0 0 1 6.3 0H21v2.6h-3.5a3.3 3.3 0 0 1-6.3 0H3zM3 15.4h3.5a3.3 3.3 0 0 1 6.3 0H21V18h-8.2a3.3 3.3 0 0 1-6.3 0H3z',
  done: 'm4 12.6 2.1-2.1 3.7 3.7 8.1-8.1L20 8.2 9.8 18.4z',
  open: 'm5 8.2 1.9-1.9L12 11.4l5.1-5.1L19 8.2l-7 7z',
  back: 'M15.8 5 14 3.2 5.2 12l8.8 8.8 1.8-1.8L8.800 12z',
} as const;

export type IconName = keyof typeof PATHS | 'today';

/** Always decorative: the control around it carries the name. */
export function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  return name === 'today'
    ? <svg viewBox="60 -315 880 880" aria-hidden="true" className={className}><path d={stroke(0, 1, 2.3)} fill="currentColor" /></svg>
    : <svg viewBox="0 0 24 24" aria-hidden="true" className={className}><path d={PATHS[name]} fill="currentColor" /></svg>;
}
