import type { Teachable } from '../language/conjugate.ts';

export const SKILLS = [
  'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing',
] as const;
export type Skill = (typeof SKILLS)[number];

export const CEFR = ['A1', 'A2', 'B1', 'B2'] as const;
export type Cefr = (typeof CEFR)[number];

export const PARTS_OF_SPEECH = [
  'noun', 'verb', 'adj', 'adv', 'pron', 'prep', 'conj', 'num', 'interj', 'phrase',
] as const;
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

export const TOPICS = [
  'greetings', 'numbers', 'time', 'home', 'descriptions', 'everyday', 'routine', 'family',
  'food', 'shopping', 'city', 'plans', 'opinions', 'travel', 'memories', 'stories', 'work',
  'feelings', 'future', 'advice', 'wishes', 'reactions', 'professional', 'debate', 'media',
  'society', 'writing', 'presenting', 'simulation',
] as const;
export type Topic = (typeof TOPICS)[number];

export type DayKind = 'lesson' | 'checkpoint' | 'phase-final' | 'final';

export interface Bilingual {
  es: string;
  en: string;
}

export interface Word extends Bilingual {
  /** Stable: derived from the Spanish, never from position. */
  id: string;
  pos: PartOfSpeech;
  gender?: 'm' | 'f' | 'mf';
  topic: Topic;
}

export interface Concept {
  id: string;
  name: string;
  area: 'grammar' | 'pronunciation' | 'communication';
  cefr: Cefr;
  /** Verb forms that count as taught once this concept is introduced. */
  tenses?: Teachable[];
  /** Small grammatical words taught with this concept. */
  forms?: string[];
  /** Verbs taught through this concept instead of the word list, such as ser. */
  verbs?: string[];
}

export interface SyllabusDay {
  day: number;
  phase: number;
  unit: number;
  kind: DayKind;
  cefr: Cefr;
  title: Bilingual;
  topic: Topic;
  objectives: { skill: Skill; text: string }[];
  introduces: string[];
  revisits: string[];
  words: Word[];
  /** What each block of the hour is about. */
  sound: string;
  listening: string;
  speaking: string;
  reading: string;
  writing: string;
  realLife: string;
}

export interface SyllabusUnit {
  unit: number;
  phase: number;
  title: Bilingual;
}

export interface Syllabus {
  units: SyllabusUnit[];
  days: SyllabusDay[];
  concepts: Record<string, Concept>;
}
