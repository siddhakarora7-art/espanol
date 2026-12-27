/**
 * Takes a still picture of every place, for the World page and for devices without 3D, and notes where each object is in it.
 * Run it after changing a drawing: npm run build && npm run stills
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { scenes } from '../content/scenes/index.ts';

const WIDTH = 1200;
const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await mkdir('public/scenes', { recursive: true });

const measure = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const open = async (page: typeof measure, id: string) => {
  await page.goto('http://localhost:4179/#/welcome');
  await page.evaluate(() => localStorage.setItem('espanol.preferences', JSON.stringify({ welcomed: true, motion: 'reduce' })));
  await page.goto(`http://localhost:4179/?${id}#/place/${id}`);
  await page.getByRole('button', { name: 'Open it early' }).click();
  await page.locator('[data-picture]').waitFor();
};
await open(measure, scenes[0]!.id);
const shown = (await measure.locator('[data-picture]').boundingBox())!.width;
await measure.close();

const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: WIDTH / shown, serviceWorkers: 'block' });
const places: Record<string, Record<string, number[]>> = {};
for (const s of scenes) {
  const page = await context.newPage();
  await open(page, s.id);
  const picture = page.locator('[data-picture]');
  if (s.deep) {
    await page.getByRole('slider').waitFor();
    await page.waitForTimeout(500);
    places[s.id] = await picture.evaluate((el) => Object.fromEntries([...el.querySelectorAll<HTMLElement>('[data-object]')].map((dot) => [dot.dataset.object!, [dot.style.left, dot.style.top].map((v) => Math.round(parseFloat(v) * 10) / 1000)])));
  } else await picture.locator('svg').waitFor();
  await page.addStyleTag({ content: '[data-object] { visibility: hidden }' });
  const png = await picture.screenshot({ style: '[data-picture] { border-radius: 0 !important }' });
  const webp = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = data;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [1200, 750];
    canvas.getContext('2d')!.drawImage(image, 0, 0, 1200, 750);
    return canvas.toDataURL('image/webp', 0.86);
  }, `data:image/png;base64,${png.toString('base64')}`);
  await writeFile(`public/scenes/${s.id}.webp`, Buffer.from(webp.split(',')[1]!, 'base64'));
  await page.close();
}
await writeFile('src/world/drawn/stills.json', `${JSON.stringify(places)}\n`);
console.log(`${scenes.length} still pictures`);
await browser.close();
await server.close();
process.exit(0);
