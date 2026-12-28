import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PHASES, phaseOf } from '../../src/content/phases.ts';
import { slices, sliceTop, TILDE } from '../../src/design/tilde.ts';
import { COURSE_DAYS, daysOfPhase, doneDays, nextDay, parseDay, type LessonProgress } from '../../src/engine/course.ts';
import { clipUrl } from '../../src/services/audio.ts';
import { isClip } from '../../src/services/clips-cache.ts';
import { wayFor } from '../../src/services/install.ts';
import { phasesAhead } from '../../src/services/offline.ts';
import { DEFAULTS, readPreferences } from '../../src/services/preferences.ts';

const day = (n: number, completedAt?: number): LessonProgress => ({ day: n, startedAt: 1, step: '', activeSeconds: 0, ...(completedAt ? { completedAt } : {}) });

describe('course position', () => {
  it('starts at Day 1 and moves to the first unfinished day', () => {
    expect(nextDay(doneDays([]))).toBe(1);
    expect(nextDay(doneDays([day(1, 5), day(2, 6), day(3)]))).toBe(3);
  });
  it('comes back to a skipped day, however far ahead you went', () => {
    expect(nextDay(doneDays([day(1, 5), day(3, 6), day(40, 7)]))).toBe(2);
  });
  it('has nowhere left to go after Day 120', () => {
    expect(nextDay(new Set(Array.from({ length: COURSE_DAYS }, (_, i) => i + 1)))).toBeUndefined();
  });
  it('covers all 120 days with six phases of 20', () => {
    expect(PHASES.flatMap((p) => daysOfPhase(p.phase))).toEqual(Array.from({ length: COURSE_DAYS }, (_, i) => i + 1));
    expect([1, 20, 21, 120].map(phaseOf)).toEqual([1, 1, 2, 6]);
  });
  it('accepts only real days in an address', () => {
    expect(['1', '120'].map(parseDay)).toEqual([1, 120]);
    for (const bad of [undefined, '', '0', '121', '-1', '1.5', '1e2', '007', 'hola']) expect(parseDay(bad)).toBeUndefined();
  });
});

describe('preferences', () => {
  it('uses the defaults when nothing usable is stored', () => {
    for (const bad of [null, '', '{oops', 'null', '[]', '"x"', '7']) expect(readPreferences(bad)).toEqual(DEFAULTS);
  });
  it('keeps valid settings beside damaged ones', () => {
    // Dark was once the default, so a dark setting from then gives way to the new one. A choice made since is kept.
    expect(readPreferences('{"theme":"dark"}').theme).toBe('light');
    expect(readPreferences('{"theme":"dark","look":2}').theme).toBe('dark');
    expect(readPreferences('{"theme":"system"}').theme).toBe('system');
    expect(readPreferences('{"theme":"light","speed":9,"motion":"reduce","welcomed":"yes"}')).toEqual({ ...DEFAULTS, theme: 'light', motion: 'reduce' });
  });
});

describe('the tilde', () => {
  it('cuts into slices that stay on the canvas', () => {
    const paths = slices(20);
    expect(new Set(paths).size).toBe(20);
    for (const path of paths) {
      const numbers = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
      expect(numbers.every(Number.isFinite)).toBe(true);
      numbers.forEach((n, i) => { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(i % 2 ? TILDE.height : TILDE.width); });
    }
  });
  it('places labels from left to right', () => {
    const xs = Array.from({ length: 20 }, (_, i) => sliceTop(i, 20).x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });
});

describe('colour contrast', () => {
  const css = readFileSync('src/design/styles.css', 'utf8').split('/* tokens:start')[1]!.split('/* tokens:end')[0]!;
  const read = (selector: string) => {
    const block = css.split(`\n${selector} {`)[1]?.split('}')[0];
    if (!block) throw new Error(`No ${selector}`);
    return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
  };
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  const themes = { dark: read(':root'), light: { ...read(':root'), ...read(":root[data-theme='light']") } };

  for (const [theme, base] of Object.entries(themes)) {
    for (const { phase, pigment } of PHASES) {
      it(`${pigment} is readable in the ${theme} theme`, () => {
        const t = { ...base, ...read(`[data-phase='${phase}']`), ...(theme === 'light' ? read(`[data-theme='light'] [data-phase='${phase}']`) : {}) };
        const pairs = [
          ...['ink', 'soft', 'accent', 'good', 'bad'].flatMap((text) => [[text, 'ground'], [text, 'raised'], [text, 'card']]),
          ['on-field', 'field'], ['on-field-soft', 'field'],
        ] as [string, string][];
        expect(contrast(t.swatch!, t.ground!), 'swatch on ground').toBeGreaterThanOrEqual(3);
        for (const [text, back] of pairs) expect(contrast(t[text]!, t[back]!), `${text} on ${back}`).toBeGreaterThanOrEqual(4.5);
        // Answers and notes sit on a wash of their own colour.
        const wash = (over: string, amount: number, under: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(over.slice(i, i + 2), 16) * amount + parseInt(under.slice(i, i + 2), 16) * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
        for (const under of ['ground', 'card']) for (const [text, over, amount] of [['good', 'good', 0.12], ['bad', 'bad', 0.12], ['ink', 'accent', 0.11], ['soft', 'accent', 0.11], ['soft', 'good', 0.12], ['soft', 'bad', 0.12], ['ink', 'ink', 0.09]] as const)
          expect(contrast(t[text]!, wash(t[over]!, amount, t[under]!)), `${text} on ${over} over ${under}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('installing', () => {
  const UA = {
    iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
    mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15',
    oldMac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15',
    chrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
    firefox: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:145.0) Gecko/20100101 Firefox/145.0',
  };
  it.each([
    ['an iPhone', UA.iphone, 5, {}, 'iphone'],
    ['an iPad, which calls itself a Mac', UA.mac, 5, {}, 'ipad'],
    ['Safari on a Mac', UA.mac, 0, {}, 'mac-safari'],
    ['Safari from before the Dock could hold websites', UA.oldMac, 0, {}, 'none'],
    ['Chrome, before and after it offers', UA.chrome, 0, {}, 'none'],
    ['Chrome, once it offers', UA.chrome, 0, { canPrompt: true }, 'button'],
    ['Firefox', UA.firefox, 0, {}, 'none'],
    ['the installed app', UA.iphone, 5, { standalone: true }, 'installed'],
  ] as const)('knows the way on %s', (_, userAgent, touchPoints, more, way) => {
    expect(wayFor({ userAgent, touchPoints, standalone: false, canPrompt: false, ...more })).toBe(way);
  });
});

it('downloads the phase you are in, the next one if there is one, then the world', () => {
  expect([1, 20, 21, 100, 101, 120].map(phasesAhead)).toEqual([[1, 2, 0], [1, 2, 0], [2, 3, 0], [5, 6, 0], [6, 0], [6, 0]]);
});

it('every recording address is recognised, and the app’s own downloads are let through', () => {
  const src = clipUrl(1, 'mx-b', 'Buenos días, Diego.');
  expect(isClip(new URL(src, 'https://example.org/espanol/').href)).toBe(true);
  expect(isClip(`https://example.org/espanol/${src}?keep`)).toBe(false);
  expect(isClip('https://example.org/espanol/assets/index.js')).toBe(false);
});
