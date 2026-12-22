import type { Tense } from './conjugate.ts';

export const TENSE_LABELS: Record<Tense, string> = {
  present: 'present', preterite: 'preterite (simple past)', imperfect: 'imperfect', future: 'future', conditional: 'conditional',
  subjPresent: 'present subjunctive', subjImperfect: 'imperfect subjunctive', imperative: 'command', negativeImperative: 'negative command',
  presentPerfect: 'present perfect', pluperfect: 'pluperfect', futurePerfect: 'future perfect', conditionalPerfect: 'conditional perfect',
  subjPerfect: 'perfect subjunctive', subjPluperfect: 'pluperfect subjunctive',
};
