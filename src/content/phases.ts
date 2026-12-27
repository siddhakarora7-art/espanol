export interface Phase {
  phase: number;
  name: string;
  pigment: string;
  /** Where the colour comes from. Follows its name in a sentence. */
  origin: string;
  aim: string;
}

export const DAYS_PER_PHASE = 20;

export const PHASES: Phase[] = [
  { phase: 1, name: 'Foundations', pigment: 'Añil', origin: 'indigo dye from a shrub grown in Central America long before the Spanish arrived.', aim: 'Sounds, greetings, numbers, everyday nouns and the present tense.' },
  { phase: 2, name: 'Building sentences', pigment: 'Achiote', origin: 'the orange-red seed that colours cochinita pibil in Yucatán.', aim: 'Irregular verbs, ser and estar, family, food, shopping and directions.' },
  { phase: 3, name: 'Everyday communication', pigment: 'Cempasúchil', origin: 'the marigold laid out for the dead in Mexico each November.', aim: 'Routines, plans and travel, and your first past tenses.' },
  { phase: 4, name: 'Intermediate Spanish', pigment: 'Grana', origin: 'the crimson of cochineal insects, farmed on cactus in Oaxaca.', aim: 'Storytelling, object pronouns, comparisons, future and conditional.' },
  { phase: 5, name: 'Advanced communication', pigment: 'Cardenillo', origin: 'verdigris, the green that forms on copper.', aim: 'The subjunctive, hypotheticals, debate, idioms and regional Spanish.' },
  { phase: 6, name: 'Real-world practice', pigment: 'Plata', origin: 'silver from the mountain above Potosí, in Bolivia.', aim: 'News, essays, presentations, simulations and the final assessment.' },
];

/** Recordings for the map, the conversations and the places are kept as if they were a phase before the first. */
export const WORLD = 0;

export const phaseOf = (day: number) => Math.min(PHASES.length, Math.ceil(day / DAYS_PER_PHASE));
