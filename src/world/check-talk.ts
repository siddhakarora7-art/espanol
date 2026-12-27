import type { Syllabus } from '../content/syllabus-types.ts';
import { coverage } from '../content/coverage.ts';
import { after, follow, NEW, type Reply, type Route, type Talk, type TalkState } from './talk.ts';

const MIN_REPLIES = 6;
const MAX_REPLIES = 18;
export const MAX_UNEXPLAINED = 0.03;

export interface Walk { endings: Set<string>; replies: Set<string>; shortest: number; longest: number; problems: string[] }

/** Walks every possible way through a conversation. */
export function walk(talk: Talk): Walk {
  const seen = new Map<string, [min: number, max: number]>();
  const result: Walk = { endings: new Set(), replies: new Set(), shortest: Infinity, longest: 0, problems: [] };
  const open = new Set<string>();
  /** The fewest and most replies from here to an ending. */
  const visit = (id: string, state: TalkState): [number, number] => {
    if (talk.endings[id]) { result.endings.add(id); return [0, 0]; }
    const turn = talk.turns[id];
    if (!turn) { result.problems.push(`leads to "${id}", which does not exist`); return [0, 0]; }
    const key = `${id} ${state.polite} ${[...state.flags].sort().join()}`;
    const known = seen.get(key);
    if (known) return known;
    if (open.has(key)) { result.problems.push(`goes round in a circle at "${id}"`); return [0, 0]; }
    open.add(key);
    const next: [number, number][] = turn.replies.length
      ? turn.replies.map((r) => { result.replies.add(r.id); const s = after(state, r); const [a, b] = visit(follow(r.routes, s), s); return [a + 1, b + 1]; })
      : [visit(follow(turn.routes, state), state)];
    open.delete(key);
    const span: [number, number] = [Math.min(...next.map(([a]) => a)), Math.max(...next.map(([, b]) => b))];
    seen.set(key, span);
    return span;
  };
  [result.shortest, result.longest] = visit(talk.start, NEW);
  return result;
}

export function checkTalk(talk: Talk, syllabus: Syllabus): string[] {
  const turns = Object.values(talk.turns);
  const endings = Object.values(talk.endings);
  const broken: string[] = [];
  const last = (routes: readonly Route[], where: string) => { const end = routes.at(-1); if (!end || end.flags.length || end.polite) broken.push(`${where} has no way on when none of its conditions hold`); };
  for (const t of turns) {
    if (!t.lines.length && t.replies.length) broken.push(`${t.id} asks for a reply to nothing`);
    if (t.replies.length === 0) last(t.routes, t.id);
    else if (t.routes.length) broken.push(`${t.id} has replies and also goes on by itself`);
    for (const r of t.replies) last(r.routes, r.id);
    const score = (r: Reply) => r.polite + r.clear;
    for (const r of t.replies) if (score(r) < 0 && !t.replies.some((o) => score(o) > score(r))) broken.push(`${r.id} is marked down, but nothing there is better`);
    if (new Set(t.replies.map((r) => r.es)).size < t.replies.length) broken.push(`${t.id} offers the same reply twice`);
    for (const l of t.lines) if (!talk.cast[l.who]) broken.push(`${t.id} is spoken by ${l.who}, who has no voice`);
  }
  const flags = new Set(turns.flatMap((t) => t.replies.flatMap((r) => r.flags)));
  for (const r of turns.flatMap((t) => [...t.routes, ...t.replies.flatMap((x) => x.routes)])) for (const f of r.flags) if (!flags.has(f)) broken.push(`waits for #${f}, which nothing sets`);
  const used = new Set(turns.flatMap((t) => [...t.routes, ...t.replies.flatMap((r) => r.routes)]).flatMap((r) => r.flags));
  for (const f of flags) if (!used.has(f)) broken.push(`remembers #${f}, but never uses it`);
  for (const { es } of [...turns.flatMap((t) => [...t.lines, ...t.replies]), ...endings.flatMap((e) => e.lines)]) {
    for (const [open, close] of ['¿?', '¡!']) if (es.split(open!).length !== es.split(close!).length) broken.push(`"${es}" is missing a ${open} or ${close}`);
  }
  if (broken.length) return broken;

  const found = walk(talk);
  const problems = [...new Set(found.problems)];
  for (const t of turns) for (const r of t.replies) if (!found.replies.has(r.id)) problems.push(`${r.id} can never be reached`);
  for (const e of endings) if (!found.endings.has(e.id)) problems.push(`the ending ${e.id} can never be reached`);
  if (endings.length < 3) problems.push('has fewer than three endings');
  if (new Set(endings.map((e) => e.outcome)).size < 3) problems.push('needs a great, a fine and a rough ending');
  if (found.shortest < MIN_REPLIES || found.longest > MAX_REPLIES) problems.push(`takes ${found.shortest} to ${found.longest} replies`);
  const voices = [...Object.values(talk.cast), talk.you];
  if (new Set(voices).size < voices.length) problems.push('gives two people the same voice');

  const text = [...turns.flatMap((t) => [...t.lines, ...t.replies]), ...endings.flatMap((e) => e.lines)].map((l) => l.es).join('\n');
  const { known, unknown } = coverage(text, talk.day, syllabus, [...Object.keys(talk.cast), ...Object.keys(talk.glosses)]);
  if (1 - known > MAX_UNEXPLAINED) problems.push(`${Math.round((1 - known) * 100)}% is neither taught by day ${talk.day} nor explained: ${unknown.join(', ')}`);
  return problems;
}

/** The words of a conversation that are neither taught by its day nor in its glossary. */
export const unexplained = (talk: Talk, syllabus: Syllabus): string[] => coverage(
  [...Object.values(talk.turns).flatMap((t) => [...t.lines, ...t.replies]), ...Object.values(talk.endings).flatMap((e) => e.lines)].map((l) => l.es).join('\n'),
  talk.day, syllabus, [...Object.keys(talk.cast), ...Object.keys(talk.glosses)]).unknown;
