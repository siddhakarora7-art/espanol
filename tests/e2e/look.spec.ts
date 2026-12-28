import type { Page } from '@playwright/test';
import { enter, expect, test, visit } from './helpers.ts';

/** What the words on a sky are really drawn over: the picture, its shading and their own shadow, measured from the screen. */
async function faint(page: Page): Promise<string[]> {
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)));
  const words = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-sky] *, nav[aria-label="Main"] *')].flatMap((el) => {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) return [];
    // Just the letters, not the padding round them.
    const range = document.createRange();
    const text = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent!.trim());
    range.setStartBefore(text[0]!);
    range.setEndAfter(text.at(-1)!);
    const box = range.getBoundingClientRect(), style = getComputedStyle(el);
    if (el.closest('.sr-only, [data-sheet], button:disabled') || box.width < 4 || box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) return [];
    // Hidden behind the menu or a sheet at this scroll position.
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, box.x + box.width / 2)), Math.min(innerHeight - 1, Math.max(0, box.y + box.height / 2)));
    if (top && !el.contains(top) && !top.contains(el)) return [];
    const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    return [{ text: el.textContent!.trim().slice(0, 40), x: box.x, y: box.y, w: box.width, h: box.height, colour: style.color, need: large ? 3 : 4.5 }];
  }));
  await page.addStyleTag({ content: '.measuring * { color: transparent !important; -webkit-text-fill-color: transparent !important }' });
  await page.evaluate(() => document.documentElement.classList.add('measuring'));
  const shot = (await page.screenshot({ scale: 'css' })).toString('base64');
  await page.evaluate(() => document.documentElement.classList.remove('measuring'));
  return page.evaluate(async ({ shot, words }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${shot}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(image, 0, 0);
    const channel = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    const light = (r: number, g: number, b: number) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    const problems: string[] = [];
    for (const w of words) {
      const x = Math.max(0, Math.round(w.x)), y = Math.max(0, Math.round(w.y)), width = Math.min(canvas.width - x, Math.round(w.w)), height = Math.min(canvas.height - y, Math.round(w.h));
      if (width < 2 || height < 2) continue;
      const { data } = c.getImageData(x, y, width, height), all: number[] = [];
      for (let i = 0; i < data.length; i += 4 * 7) all.push(light(data[i]!, data[i + 1]!, data[i + 2]!));
      all.sort((a, b) => a - b);
      const [r, g, b] = w.colour.match(/[\d.]+/g)!.map(Number) as [number, number, number], own = light(r, g, b);
      // Nearly the hardest spot: a few bright pixels at an edge don't stop anyone reading.
      const back = all[Math.floor(all.length * (own > 0.4 ? 0.85 : 0.15))]!;
      const contrast = (Math.max(own, back) + 0.05) / (Math.min(own, back) + 0.05);
      if (contrast < w.need) problems.push(`${contrast.toFixed(2)} of ${w.need}: ${w.text}`);
    }
    return problems;
  }, { shot, words });
}

for (const phase of [1, 2, 3, 4, 5, 6]) {
  test(`words can be read against sky ${phase}`, async ({ page }, { project }) => {
    test.skip(!['mac-chrome', 'iphone'].includes(project.name), 'The pictures are the same everywhere. One wide and one narrow screen is enough.');
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const day = (phase - 1) * 20;
    await enter(page, { done: day, theme: 'light' });
    const found: string[] = [];
    for (const route of ['/', '/course', '/practice', '/progress', '/world', `/day/${day + 3}`, `/world/${['mexico', 'cuba', 'uruguay', 'paraguay', 'venezuela', 'equatorial-guinea'][phase - 1]}`, '/practice/lab/pronouns', `/talk/${['coffee', 'hobbies', 'hotel', 'work', 'work', 'work'][phase - 1]}`]) {
      await visit(page, route);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await page.waitForTimeout(250);
      found.push(...(await faint(page)).map((p) => `${route} ${p}`));
    }
    expect(found).toEqual([]);
  });
}

test('a device that can’t keep up gets a calmer version, and can still ask for the flight', async ({ page }) => {
  await enter(page, { done: 12 });
  await page.evaluate(() => sessionStorage.setItem('espanol.calm', '1'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-pace', 'calm');
  await expect(page.getByRole('link', { name: 'Start Day 13' })).toBeVisible();
  expect(await page.evaluate(() => [document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).length, getComputedStyle(document.querySelector('nav')!).backdropFilter])).toEqual([0, 'none']);
  await visit(page, '/world');
  await expect(page.getByRole('region', { name: 'Countries' })).toBeVisible();
  await expect(page.locator('[data-crossing]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Fly there' }).click();
  await expect(page.locator('[data-crossing]')).toHaveCount(1);
});
