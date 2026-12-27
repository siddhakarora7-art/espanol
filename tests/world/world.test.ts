import { describe, expect, it } from 'vitest';
import { ART } from '../../content/art.ts';
import { countries } from '../../content/countries/index.ts';
import { lab } from '../../content/lab.ts';
import { scenes } from '../../content/scenes/index.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { talks } from '../../content/talks/index.ts';
import { verbs } from '../../content/verbs.ts';
import { conjugate } from '../../src/language/conjugate.ts';
import { build, HOW, WHEN, WHO } from '../../src/world/builder.ts';
import { checkCountry, checkScene } from '../../src/world/check-places.ts';
import { checkTalk, walk } from '../../src/world/check-talk.ts';
import { better, talk } from '../../src/world/talk.ts';
import map from '../../src/world/drawn/map.json' with { type: 'json' };

describe('conversations', () => {
  it.each(talks.map((t) => [t.id, t] as const))('%s can be finished however you answer, using words you know or can look up', (_, t) => {
    expect(checkTalk(t, syllabus)).toEqual([]);
  });
  it('covers the ten situations, each with its own id', () => {
    expect(new Set(talks.map((t) => t.id)).size).toBe(10);
  });
  it('notices a dead end, a circle and an ending nobody can reach', () => {
    const info = { id: 'x', title: 'a | b', day: 5, cast: { Ana: 'mx-b' }, you: 'mx-a', setting: '', goal: '', ability: '', glosses: '' } as const;
    expect(walk(talk(info, '@a\nHola. | Hi.\n> Hola. | Hi. => b // x\n@b\n~ a\n=e great: E\n// x')).problems).toEqual([expect.stringContaining('circle')]);
    expect(walk(talk(info, '@a\nHola. | Hi.\n> Hola. | Hi. => gone // x')).problems).toEqual([expect.stringContaining('gone')]);
    expect(walk(talk(info, '@a\nHola. | Hi.\n> Hola. | Hi. => e // x\n=e great: E\n// x\n=f rough: F\n// x')).endings).toEqual(new Set(['e']));
  });
  it('suggests something better only when a reply was marked down', () => {
    const turn = talks[0]!.turns[talks[0]!.start]!;
    for (const t of talks) for (const u of Object.values(t.turns)) for (const r of u.replies) expect(better(u, r) === undefined).toBe(r.polite >= 0 && r.clear >= 0);
    expect(turn.replies.length).toBeGreaterThan(1);
  });
});

describe('countries', () => {
  it.each(countries.map((c) => [c.id, c] as const))('%s is complete', (_, c) => { expect(checkCountry(c)).toEqual([]); });
  it('has all twenty Spanish-speaking countries and Puerto Rico, one at each checkpoint', () => {
    expect(countries).toHaveLength(21);
    expect(countries.filter((c) => c.full)).toHaveLength(10);
    expect(countries.map((c) => c.day)).toEqual(Array.from({ length: 21 }, (_, i) => (i + 1) * 5));
  });
  it('is drawn on the map', () => {
    for (const c of countries) {
      const drawn = (map.countries as unknown as Record<string, { d: string; at: number[]; alone: string }>)[c.id]!;
      expect(drawn.d.length).toBeGreaterThan(50);
      expect(drawn.alone.length).toBeGreaterThan(50);
      expect(drawn.at[0]! > 0 && drawn.at[0]! < map.width && drawn.at[1]! > 0 && drawn.at[1]! < map.height).toBe(true);
    }
  });
});

describe('places', () => {
  const known = new Set(talks.map((t) => t.id));
  it.each(scenes.map((s) => [s.id, s] as const))('%s is complete', (_, s) => { expect(checkScene(s, known)).toEqual([]); });
});

describe('grammar lab', () => {
  it('has the right verb forms', () => {
    const past = { 'past-0': 'ser', 'past-1': 'llover', 'past-2': 'abrir', 'past-3': 'entrar', 'past-4': 'llevar', 'past-5': 'pedir', 'past-6': 'tener', 'past-7': 'regalar' } as Record<string, string>;
    for (const c of lab.past) {
      const person = c.id === 'past-0' ? 'ellos' : 'el', verb = verbs[past[c.id]!];
      if (!verb) continue;
      expect([c.line, c.point].map((x) => x.toLowerCase())).toEqual([conjugate(verb, 'imperfect', person), conjugate(verb, 'preterite', person)]);
    }
  });
  it('never repeats an option', () => { for (const p of lab.pronouns) expect(new Set(p.options).size).toBe(3); });
  it('builds sentences in both languages', () => {
    const [yo, tu, ella, , ustedes] = WHO, [hablar, , , ir] = lab.actions;
    expect(build(yo!, hablar!, 'present', 'yes')).toMatchObject({ es: 'Hablo español todos los días.', en: 'I speak Spanish every day.' });
    expect(build(ella!, hablar!, 'present', 'no')).toMatchObject({ es: 'Ella no habla español todos los días.', en: 'She doesn’t speak Spanish every day.' });
    expect(build(tu!, ir!, 'past', 'ask')).toMatchObject({ es: '¿Fuiste al mercado ayer?', en: 'Did you go to the market yesterday?' });
    expect(build(ustedes!, ir!, 'future', 'yes')).toMatchObject({ es: 'Ustedes van a ir al mercado mañana.', en: 'You all are going to go to the market tomorrow.' });
    expect(build(yo!, ir!, 'future', 'ask').en).toBe('Am I going to go to the market tomorrow?');
    for (const who of WHO) for (const a of lab.actions) for (const when of WHEN) for (const how of HOW) expect(build(who, a, when.id, how.id).es).toMatch(/^(¿.+\?|[^¿?]+\.)$/);
  });
});

it('every picture belongs to a course word', () => {
  const words = new Set(syllabus.days.flatMap((d) => d.words.map((w) => w.es)));
  expect(Object.keys(ART).filter((w) => !words.has(w))).toEqual([]);
});
