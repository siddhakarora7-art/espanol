import { appearsIn } from './words-in.ts';
import type { Country } from './country.ts';
import type { Scene } from './scene.ts';

const balanced = (es: string) => ['¿?', '¡!'].every(([open, close]) => es.split(open!).length === es.split(close!).length);

export function checkCountry(c: Country): string[] {
  const problems: string[] = [];
  const size = (what: string, count: number, full: [number, number], short: [number, number]) => {
    const [min, max] = c.full ? full : short;
    if (count < min || count > max) problems.push(`has ${count} ${what}, not ${min} to ${max}`);
  };
  size('words', c.words.length, [6, 8], [3, 5]);
  size('sounds', c.sounds.length, [2, 3], [1, 1]);
  size('notes on culture', c.culture.length, [2, 3], [1, 2]);
  size('questions', c.challenge.length, [4, 5], [2, 3]);
  if (c.day % 5) problems.push(`opens on day ${c.day}, which isn't a checkpoint`);
  for (const w of c.words) {
    if (!balanced(w.es + w.example.es)) problems.push(`"${w.example.es}" is missing a ¿ or ¡`);
    if (!appearsIn(w.es, w.example.es)) problems.push(`the example for "${w.es}" doesn't use it`);
  }
  for (const s of c.sounds) for (const h of s.heard) for (const ipa of [h.usual, h.here]) if (!/^(\/[^/]+\/|\[[^\]]+\])$/.test(ipa)) problems.push(`"${ipa}" isn't in brackets`);
  for (const q of c.challenge) {
    if (q.answer < 0 || q.options.length < 3 || new Set(q.options).size < q.options.length) problems.push(`"${q.question}" needs three different answers`);
  }
  return problems;
}

export function checkScene(s: Scene, talks: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  const ids = new Set(s.objects.map((o) => o.id));
  if (ids.size < s.objects.length) problems.push('has two objects with the same id');
  if (s.objects.length < 12) problems.push(`has only ${s.objects.length} objects`);
  if (s.tasks.length < 5) problems.push(`has only ${s.tasks.length} tasks`);
  if (!talks.has(s.talk)) problems.push(`leads to a conversation called ${s.talk}, which doesn't exist`);
  for (const o of s.objects) {
    if (o.at.length !== (s.deep ? 3 : 2) || o.at.some((n) => Number.isNaN(n))) problems.push(`${o.id} has no proper position`);
    if (!s.deep && o.at.some((n) => n < 0.03 || n > 0.97)) problems.push(`${o.id} is at the very edge of the picture`);
    if (!/^(el|la|los|las) /.test(o.es)) problems.push(`"${o.es}" has no article`);
    if (!appearsIn(o.es, o.example.es)) problems.push(`the example for "${o.es}" doesn't use it`);
    if (!balanced(o.example.es)) problems.push(`"${o.example.es}" is missing a ¿ or ¡`);
  }
  for (const t of s.tasks) {
    const target = s.objects.find((o) => o.id === t.find);
    if (!target) problems.push(`asks for ${t.find}, which isn't there`);
    else if (appearsIn(target.es, t.es)) problems.push(`"${t.es}" gives the answer away`);
    if (!balanced(t.es)) problems.push(`"${t.es}" is missing a ¿ or ¡`);
  }
  return problems;
}
