import { motion } from 'motion/react-sync';
import { useMemo } from 'react';
import { useStillness } from '../app/hooks.ts';
import { slices, stroke, TILDE } from './tilde.ts';

/**
 * The route: one slice of the tilde for each day of a phase.
 * Decorative. The same facts must appear in words beside it.
 */
export function Tilde({ days, done, current, draw = false, className = '' }: {
  days: readonly number[]; done: ReadonlySet<number>; current?: number | undefined; draw?: boolean; className?: string;
}) {
  const still = useStillness();
  const paths = useMemo(() => slices(days.length), [days.length]);
  const here = current === undefined ? -1 : days.indexOf(current);
  const animate = draw && !still;
  return (
    <motion.svg
      viewBox={`0 0 ${TILDE.width} ${TILDE.height}`} aria-hidden="true" className={`block w-full ${className}`}
      initial={animate ? { clipPath: 'inset(0 100% 0 0)' } : false}
      animate={{ clipPath: 'inset(0 0% 0 0)' }}
      transition={{ duration: 1.1, ease: [0.45, 0, 0.2, 1] }}
    >
      {paths.map((path, i) => i !== here && (
        <path key={i} d={path} fill="currentColor" opacity={done.has(days[i]!) ? 1 : 0.26} />
      ))}
      {here >= 0 && <path d={stroke(here / days.length + (here ? 0.003 : 0), (here + 1) / days.length - 0.003, 1.5)} fill="currentColor" />}
    </motion.svg>
  );
}
