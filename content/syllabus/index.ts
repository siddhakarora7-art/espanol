import { buildSyllabus } from '../../src/content/build-syllabus.ts';
import { phase1 } from './phase-1.ts';
import { phase2 } from './phase-2.ts';
import { phase3 } from './phase-3.ts';
import { phase4 } from './phase-4.ts';
import { phase5 } from './phase-5.ts';
import { phase6 } from './phase-6.ts';

export const syllabus = buildSyllabus([phase1, phase2, phase3, phase4, phase5, phase6]);
