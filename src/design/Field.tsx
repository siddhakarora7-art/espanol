import type { ReactNode } from 'react';
import { Sky } from './Sky.tsx';

/** The sky at the top of a page. On phones it also colours the status bar. */
export const Field = ({ phase, children, className = '' }: { phase: number; children: ReactNode; className?: string }) => (
  <Sky phase={phase} className={className}>{children}</Sky>
);
