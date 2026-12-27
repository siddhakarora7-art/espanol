import type { Talk } from '../../src/world/talk.ts';
import { airport } from './airport.ts';
import { coffee } from './coffee.ts';
import { directions } from './directions.ts';
import { emergency } from './emergency.ts';
import { friends } from './friends.ts';
import { hobbies } from './hobbies.ts';
import { hotel } from './hotel.ts';
import { market } from './market.ts';
import { meeting } from './meeting.ts';
import { work } from './work.ts';

/** In the order the course prepares you for them. */
export const talks: readonly Talk[] = [meeting, coffee, market, friends, hobbies, directions, airport, hotel, emergency, work];
