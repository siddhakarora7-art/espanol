import type { Page } from '@playwright/test';
import { takeLesson } from './driver.ts';
import { expect, saved, test as base, visit } from './helpers.ts';
import { Site } from './site.ts';

/** These run the app exactly as published, with its service worker, on a server that can really be switched off. */
base.skip(!!process.env.SITE, 'These bring their own server.');
base.use({ serviceWorkers: 'allow' });
const test = base.extend<{ site: Site }>({
  // eslint-disable-next-line no-empty-pattern
  site: async ({}, use) => {
    const site = new Site();
    await site.up();
    await use(site);
    await site.down().catch(() => {});
  },
});

const h1 = { level: 1 } as const;
const title = (page: Page) => page.getByRole('heading', h1);
/** A lost connection is reported in the console, as it should be. Anything else still counts. */
const forgive = (problems: string[]) => { const kept = problems.filter((p) => !/Failed to load resource|Cannot load http|ERR_|Could not connect|connection|503|Failed to fetch|Load failed/i.test(p)); problems.length = 0; problems.push(...kept); };

async function begin(page: Page, site: Site, preferences: object = {}) {
  await page.addInitScript((p) => { if (!localStorage.getItem('espanol.preferences')) localStorage.setItem('espanol.preferences', JSON.stringify(p)); }, { welcomed: true, autoDownload: false, safetySeen: true, ...preferences });
  await page.goto(site.url);
  await expect(title(page)).toHaveText('Hola');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
}
const offlinePart = (page: Page) => page.getByRole('region', { name: 'Offline' });

test('without a connection the app opens, and a whole lesson can be taken and is saved', async ({ page, site, problems }) => {
  test.setTimeout(90_000);
  await begin(page, site);
  await site.down();
  await page.reload();
  await expect(title(page)).toHaveText('Hola');
  // A day that was never opened while there was a connection.
  await visit(page, '/day/13/lesson');
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible();
  await visit(page, '/');
  await page.getByRole('link', { name: 'Start Day 1' }).click();
  await takeLesson(page, 1);
  await expect(title(page)).toHaveText('Day 1 is done');
  // No one reloads within a few thousandths of a second of the last step, but a test does.
  await expect.poll(async () => (await saved(page, 'lessonProgress'))[0]!.step).toBe('finish');
  await page.reload();
  await expect(title(page)).toHaveText('Day 1 is done');
  expect((await saved<{ day: number; completedAt?: number }>(page, 'lessonProgress')).find((p) => p.day === 1)!.completedAt).toBeDefined();
  // Everything this site stores says whose it is, because the address is shared with other sites.
  expect((await page.evaluate(() => caches.keys())).filter((name) => !name.includes('espanol'))).toEqual([]);
  forgive(problems);
});

test('the world works without a connection too, drawings included', async ({ page, site, problems }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => localStorage.setItem('espanol.preferences', '{"welcomed":true,"autoDownload":false,"safetySeen":true}'));
  await begin(page, site);
  await site.down();
  await visit(page, '/world');
  await expect(page.getByRole('region', { name: 'Countries' }).getByRole('link')).toHaveCount(21);
  const picture = page.getByRole('link', { name: /El Café Luna/ }).locator('img');
  await picture.scrollIntoViewIfNeeded();
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(1000);
  await visit(page, '/place/cafe');
  await page.getByRole('button', { name: 'Open it early' }).click();
  await expect(page.getByRole('slider', { name: 'Look left or right' }).or(page.getByText('This device can’t show the place in 3D'))).toBeVisible({ timeout: 30_000 });
  await visit(page, '/place/calle');
  await page.getByRole('button', { name: 'Open it early' }).click();
  await expect(page.locator('[data-picture] svg')).toBeVisible();
  await visit(page, '/talk/meeting');
  await page.getByRole('button', { name: 'Open it early' }).click();
  await page.getByRole('button', { name: 'Start talking' }).click();
  await expect(page.getByRole('region', { name: 'What do you say?' })).toBeVisible();
  await visit(page, '/practice/lab/verbs');
  await expect(page.getByRole('row', { name: /^yo/ })).toContainText('hablo');
  forgive(problems);
});

test('recordings download by themselves, then play without a connection', async ({ page, site, problems, browserName }) => {
  test.setTimeout(90_000);
  await begin(page, site, { autoDownload: true });
  await visit(page, '/settings/offline');
  await expect(page.getByRole('heading', { name: 'Offline' })).toBeInViewport();
  await expect(offlinePart(page)).toContainText('open without a connection');
  await expect(offlinePart(page).getByText('Ready offline, 30 MB')).toBeVisible({ timeout: 60_000 });
  await expect(offlinePart(page).getByText('Ready offline, 17 MB')).toBeVisible({ timeout: 60_000 });
  // Each one was fetched once.
  const clips = site.requests.filter((path) => path.endsWith('.m4a'));
  expect(clips.length).toBe(new Set(clips).size);
  await site.down();
  await page.reload();
  await expect(offlinePart(page).getByText('Ready offline, 30 MB')).toBeVisible();
  await visit(page, '/day/9');
  const play = page.getByRole('button', { name: /^Play / }).first();
  await play.click();
  if (browserName === 'webkit') {
    // The test build of Chromium has no AAC decoder. Chrome itself does.
    await expect(page.getByRole('button', { name: /^Stop / })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Stop / })).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  }
  // Players ask for a clip in pieces, so a piece must come back as one.
  const piece = await page.evaluate(async () => {
    const [url] = (await (await caches.open('espanol-audio')).keys()).map((r) => r.url);
    const response = await fetch(url!, { headers: { Range: 'bytes=10-19' } });
    return { status: response.status, length: (await response.arrayBuffer()).byteLength };
  });
  expect(piece).toEqual({ status: 206, length: 10 });
  forgive(problems);
});

test('a broken download says so, keeps what it has and carries on later', async ({ page, site, problems }) => {
  test.setTimeout(60_000);
  await begin(page, site);
  let served = 0;
  site.allow = (path) => !path.endsWith('.m4a') || ++served <= 300;
  await visit(page, '/settings/offline');
  const part = offlinePart(page);
  await expect(part.getByText('Not downloaded, 30 MB')).toBeVisible();
  await part.getByRole('button', { name: 'Download Foundations' }).click();
  await expect(part.getByRole('alert')).toContainText('The download stopped.', { timeout: 20_000 });
  const have = Number(/(\d+) of 1487/.exec((await part.getByText(/of 1487 recordings/).textContent())!)![1]);
  expect(have).toBeGreaterThan(200);
  site.allow = () => true;
  site.requests = [];
  await part.getByRole('button', { name: 'Download Foundations' }).click();
  await expect(part.getByText('Ready offline, 30 MB')).toBeVisible({ timeout: 45_000 });
  expect(site.requests.filter((path) => path.endsWith('.m4a'))).toHaveLength(1487 - have);
  await part.getByRole('button', { name: 'Remove Foundations recordings' }).click();
  await expect(part.getByText('Not downloaded, 30 MB')).toBeVisible();
  forgive(problems);
});

test('a poor connection doesn’t end a download, and an interrupted first visit is put right on the next', async ({ page, site, problems }) => {
  test.setTimeout(60_000);
  // One of the app's own files never arrives.
  site.allow = (path) => path !== 'icons/512.png';
  await page.addInitScript(() => localStorage.setItem('espanol.preferences', '{"welcomed":true,"autoDownload":false,"safetySeen":true}'));
  await page.goto(`${site.url}#/settings/offline`);
  await expect(offlinePart(page)).toContainText('couldn’t be stored this time');
  // Now everything arrives, but every fifth recording is lost the first time it is asked for.
  const lost = new Set<string>();
  let asked = 0;
  site.allow = (path) => {
    if (!path.endsWith('.m4a') || lost.has(path) || ++asked % 5) return true;
    lost.add(path);
    return false;
  };
  await page.reload();
  await expect(offlinePart(page)).toContainText('open without a connection');
  await offlinePart(page).getByRole('button', { name: 'Download Foundations' }).click();
  await expect(offlinePart(page).getByText('Ready offline, 30 MB')).toBeVisible({ timeout: 45_000 });
  expect(lost.size).toBeGreaterThan(200);
  forgive(problems);
});

test('a recording heard once is kept, and one that isn’t here says so', async ({ page, site, problems, browserName }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await begin(page, site);
  await visit(page, '/day/1');
  await page.getByRole('button', { name: 'Play hola', exact: true }).click();
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('espanol-audio')).keys()).length)).toBe(1);
  await site.down();
  await page.reload();
  await page.evaluate(() => Object.defineProperty(navigator, 'onLine', { value: false }));
  if (browserName === 'webkit') {
    await page.getByRole('button', { name: 'Play hola', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Stop hola', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Stop/ })).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Play adiós', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Not downloaded. Connect to hear it.');
  forgive(problems);
});

test('a new version waits for you, leaves lessons alone and keeps your progress', async ({ page, context, site, problems }) => {
  await begin(page, site);
  const version = (p: Page) => p.locator('html').getAttribute('data-version');
  await page.getByRole('link', { name: 'Start Day 1' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  const where = await title(page).textContent();
  const other = await context.newPage();
  await other.goto(site.url);
  await expect(other.getByRole('link', { name: 'Continue Day 1' })).toBeVisible();

  site.version = 2;
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
  const notice = (p: Page) => p.getByText('A new version of ESPAÑOL is ready.');
  await expect(notice(other)).toBeVisible();
  // Nothing appears or changes in the open lesson, even after a reload.
  await expect(notice(page)).toHaveCount(0);
  await page.reload();
  await expect(title(page)).toHaveText(where!);
  expect(await version(page)).toBeNull();

  await other.getByRole('button', { name: 'Update now' }).click();
  await expect(other.locator('html')).toHaveAttribute('data-version', '2');
  await expect(notice(other)).toHaveCount(0);
  await expect(other.getByRole('link', { name: 'Continue Day 1' })).toBeVisible();
  // The lesson in the first tab is still where it was, and offers the new version once you leave it.
  await expect(title(page)).toHaveText(where!);
  expect(await version(page)).toBeNull();
  await visit(page, '/');
  await expect(notice(page)).toBeVisible();
  await page.getByRole('button', { name: 'Update now' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-version', '2');
  // Safari's engine sometimes reports a request that was cut off as the old version handed over. The page above had already recovered.
  if (problems.some((p) => p === 'Service Worker context closed')) problems.splice(0, Infinity, ...problems.filter((p) => !/Service Worker context closed|^Cannot load \.$/.test(p)));
});
