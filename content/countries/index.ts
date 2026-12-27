import type { Country } from '../../src/world/country.ts';
import * as north from './north-and-caribbean.ts';
import * as south from './south-and-atlantic.ts';

/** In the order the course opens them. */
export const countries: readonly Country[] = [...Object.values(north), ...Object.values(south)].sort((a, b) => a.day - b.day);
