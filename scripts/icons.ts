/** Draws the app icons: the N of ESPAÑOL under its tilde, on añil blue. Run after changing the design. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { stroke, TILDE } from '../src/design/tilde.ts';

const font = readFileSync('node_modules/@fontsource-variable/alegreya/files/alegreya-latin-wght-normal.woff2').toString('base64');
const FIELD = '#24408e', INK = '#f3f1ea';

/** `share` is how much of the square the drawing fills. Android may crop a maskable icon to its middle 80%. */
const page = (size: number, share: number, corner: number) => `<!doctype html><style>
@font-face { font-family: A; src: url(data:font/woff2;base64,${font}); font-weight: 400 900; }
body { margin: 0; } main { width: ${size}px; height: ${size}px; background: ${FIELD}; color: ${INK}; border-radius: ${corner * size}px; display: grid; place-items: center; }
div { position: relative; width: ${share * size}px; height: ${share * size}px; }
svg { position: absolute; top: 0; left: 3%; width: 94%; } b { position: absolute; inset: auto 0 0; text-align: center; font: 850 ${share * size * 1.06}px/0.66 A; }
</style><main><div><svg viewBox="40 0 ${TILDE.width - 80} ${TILDE.height}"><path fill="currentColor" d="${stroke(0, 1, 1.5)}"/></svg><b>N</b></div></main>`;

mkdirSync('public/icons', { recursive: true });
const browser = await chromium.launch();
for (const [name, size, share, corner] of [['192', 192, 0.7, 0.18], ['512', 512, 0.7, 0.18], ['maskable', 512, 0.54, 0], ['apple', 180, 0.66, 0]] as const) {
  const tab = await browser.newPage({ viewport: { width: size, height: size } });
  await tab.setContent(page(size, share, corner));
  await tab.evaluate(() => document.fonts.ready);
  writeFileSync(`public/icons/${name}.png`, await tab.screenshot({ omitBackground: true }));
}
await browser.close();
// The browser tab has room for little more than the tilde.
writeFileSync('public/icons/tab.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect width="1000" height="1000" rx="180" fill="${FIELD}"/><path transform="translate(80 290) scale(.84 1.68)" fill="${INK}" d="${stroke(0, 1, 1.7)}"/></svg>\n`);
