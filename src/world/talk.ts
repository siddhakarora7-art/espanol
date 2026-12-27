import type { Bilingual } from '../content/syllabus-types.ts';
import type { Voice } from '../content/clip-id.ts';

/** Branching conversations, written as plain text and read into a graph. */

export interface Line extends Bilingual { who: string }
/** Where a turn leads. The first route whose conditions hold is taken, and the last has none. */
export interface Route { to: string; polite?: { op: '>=' | '<'; than: number }; flags: string[] }
export interface Reply extends Bilingual {
  id: string;
  routes: Route[];
  /** How it lands: +1, 0 or -1. */
  polite: number;
  clear: number;
  /** Remembered for later in the conversation. */
  flags: string[];
  note: string;
}
export type Outcome = 'great' | 'fine' | 'rough';
export interface Ending { id: string; outcome: Outcome; title: string; lines: Line[]; text: string }
export interface Turn { id: string; lines: Line[]; replies: Reply[]; routes: Route[] }

export interface TalkInfo {
  id: string;
  title: Bilingual;
  /** The day after which you know enough for it. */
  day: number;
  /** Who you talk to, first the one who speaks by default. */
  cast: Record<string, Voice>;
  /** The voice that models your own lines. */
  you: Voice;
  setting: string;
  goal: string;
  /** What finishing it well, without hints, shows you can do. */
  ability: string;
  glosses: Record<string, string>;
}
export interface Talk extends TalkInfo { start: string; turns: Record<string, Turn>; endings: Record<string, Ending> }

/** "azúcar=sugar; leche=milk" */
export const glossary = (list: string): Record<string, string> => Object.fromEntries(
  list.split(';').map((entry) => entry.split('=').map((s) => s.trim())).filter(([es, en]) => es && en) as [string, string][]);

const both = (text: string): Bilingual => {
  const [es, en] = text.split(' | ').map((s) => s.trim());
  if (!es || !en) throw new Error(`Needs Spanish and English: "${text}"`);
  return { es, en };
};

/** "p>=2:warm; #late#wet:rain; fine" */
const routesOf = (text: string): Route[] => text.split(';').map((part) => {
  const [when, to] = part.includes(':') ? part.split(':').map((s) => s.trim()) : ['', part.trim()];
  const polite = when!.match(/p(>=|<)(-?\d+)/);
  return { to: to!, flags: [...when!.matchAll(/#(\w+)/g)].map((m) => m[1]!), ...(polite ? { polite: { op: polite[1] as '>=' | '<', than: Number(polite[2]) } } : {}) };
});

/**
 * Reads a conversation.
 *   @id            starts a turn. "@id Name" gives it another speaker.
 *   es | en        something they say
 *   > es | en => next +p -c #flag // why it lands that way       one of your replies
 *   ~ p>=2:a; b    goes on without waiting for you
 *   =id great: Title      an ending, followed by last words and "// what happens"
 */
export function talk(info: Omit<TalkInfo, 'glosses' | 'title'> & { title: string; glosses: string }, script: string): Talk {
  const turns: Record<string, Turn> = {}, endings: Record<string, Ending> = {};
  const first = Object.keys(info.cast)[0]!;
  let start = '', who = first, turn: Turn | undefined, ending: Ending | undefined;
  for (const line of script.split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('@')) {
      const [, id, name] = line.match(/^@(\w+)(?: (.+))?$/)!;
      if (turns[id!]) throw new Error(`${info.id}: two turns are called ${id}`);
      who = name ?? first;
      ending = undefined;
      turn = turns[id!] = { id: id!, lines: [], replies: [], routes: [] };
      start ||= id!;
    } else if (line.startsWith('=')) {
      const [, id, outcome, title, , name] = line.match(/^=(\w+) (great|fine|rough): (.+?)( \((\w+)\))?$/)!;
      turn = undefined;
      who = name ?? first;
      ending = endings[id!] = { id: id!, outcome: outcome as Outcome, title: title!, lines: [], text: '' };
    } else if (line.startsWith('>')) {
      const match = line.match(/^> (.+?) => (.+?) \/\/ (.+)$/);
      if (!match || !turn) throw new Error(`${info.id}: cannot read "${line}"`);
      const [target, ...marks] = match[2]!.split(/ (?=[+-][pc]|#)/);
      const mark = (name: string) => (marks.includes(`+${name}`) ? 1 : marks.includes(`-${name}`) ? -1 : 0);
      turn.replies.push({
        ...both(match[1]!), id: `${turn.id}${turn.replies.length}`, routes: routesOf(target!), polite: mark('p'), clear: mark('c'),
        flags: marks.filter((m) => m.startsWith('#')).map((m) => m.slice(1)), note: match[3]!,
      });
    } else if (line.startsWith('~')) turn!.routes = routesOf(line.slice(1));
    else if (line.startsWith('//')) ending!.text = line.slice(2).trim();
    else (ending ?? turn!).lines.push({ who, ...both(line) });
  }
  return { ...info, title: both(info.title), glosses: glossary(info.glosses), start, turns, endings };
}

export interface TalkState { polite: number; flags: ReadonlySet<string> }
export const NEW: TalkState = { polite: 0, flags: new Set() };

export const after = (state: TalkState, reply: Reply): TalkState =>
  ({ polite: state.polite + reply.polite, flags: reply.flags.length ? new Set([...state.flags, ...reply.flags]) : state.flags });

export const follow = (routes: readonly Route[], { polite, flags }: TalkState): string =>
  routes.find((r) => r.flags.every((f) => flags.has(f)) && (!r.polite || (r.polite.op === '>=' ? polite >= r.polite.than : polite < r.polite.than)))!.to;

/** The reply that would have landed best in the same place, if yours landed badly. */
export function better(turn: Turn, reply: Reply): Reply | undefined {
  if (reply.polite >= 0 && reply.clear >= 0) return undefined;
  const score = (r: Reply) => r.polite + r.clear;
  const best = [...turn.replies].sort((a, b) => score(b) - score(a))[0]!;
  return score(best) > score(reply) ? best : undefined;
}
