import { phaseOf } from '../../../content/phases.ts';
import type { Country } from '../../../world/country.ts';
import type { Scene } from '../../../world/scene.ts';

/** One window on the way across: a place you can walk into, or a country. */
export interface CrossingStop { id: string; day: number; phase: number; to: string; es: string; en: string; about: string; image?: string }

const COUNTRIES = ['mexico', 'spain', 'argentina', 'costa-rica', 'bolivia', 'el-salvador', 'puerto-rico', 'equatorial-guinea'];

/** Twelve or so windows, in the order the course opens them, so the sky turns from dawn to night as you go. */
export function stopsOf(world: { scenes: readonly Scene[]; countries: readonly Country[] }): CrossingStop[] {
  return [
    ...world.scenes.map((s) => ({ id: s.id, day: s.day, phase: phaseOf(s.day), to: `/place/${s.id}`, es: s.title.es, en: s.title.en, about: s.setting, image: `${import.meta.env.BASE_URL}scenes/${s.id}.webp` })),
    ...world.countries.filter((c) => COUNTRIES.includes(c.id)).map((c) => ({ id: c.id, day: c.day, phase: phaseOf(c.day), to: `/world/${c.id}`, es: c.name.es, en: c.name.en, about: c.intro })),
  ].sort((a, b) => a.day - b.day);
}
