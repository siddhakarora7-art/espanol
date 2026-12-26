import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { axeProblems, enter, expect, overflow, saved, seed, test, visit } from './helpers.ts';
import { history } from './history.ts';

const h1 = { level: 1 } as const;
const part = (page: Page) => page.getByRole('region', { name: 'Backup' });
const choose = (page: Page, name: string, body: string | Buffer) => page.getByLabel('Backup file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(body) });

/** Saves a backup as a download and returns the file. The Share sheet, which iPhones use, has its own test. */
async function saveBackup(page: Page): Promise<{ name: string; text: string }> {
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }));
  const downloading = page.waitForEvent('download');
  await part(page).getByRole('button', { name: 'Save a backup' }).click();
  const download = await downloading;
  return { name: download.suggestedFilename(), text: await readFile(await download.path(), 'utf8') };
}

const RECORDING = { key: '3-s1', day: 3, es: 'Hola', at: 5, type: 'audio/mp4', seconds: 1 };

test('a backup moves everything to another device', async ({ page, browser, contextOptions }, { project }) => {
  await enter(page);
  const past = history(12, Date.now());
  await seed(page, { ...past, notes: [{ day: 3, text: 'ojo: ñ', updatedAt: 9 }] });
  await page.evaluate((r) => new Promise<void>((resolve) => {
    const open = indexedDB.open('espanol');
    open.onsuccess = () => { const t = open.result.transaction('recordings', 'readwrite'); t.objectStore('recordings').put({ ...r, bytes: new Uint8Array([0, 127, 128, 255]).buffer }); t.oncomplete = () => { open.result.close(); resolve(); }; };
  }), RECORDING);
  await page.reload();
  await visit(page, '/progress');
  await expect(part(page)).toContainText('You haven’t saved a backup on this device yet.');
  await page.getByRole('link', { name: 'Go to backups' }).click();
  await expect(page.getByRole('heading', { name: 'Backup', exact: true })).toBeInViewport();
  await part(page).getByRole('checkbox', { name: /Include 1 voice recording/ }).check();
  const { name, text } = await saveBackup(page);
  expect(name).toMatch(/^espanol-\d{4}-\d\d-\d\d\.json$/);
  await expect(part(page)).toContainText('You haven’t answered anything since.');

  const second = await browser.newContext({ ...contextOptions, ...project.use, serviceWorkers: 'block' });
  const phone = await second.newPage();
  await phone.goto('./');
  await phone.getByRole('link', { name: 'Restore a backup' }).click();
  await expect(phone.getByRole('heading', { name: 'Backup', exact: true })).toBeInViewport();
  await choose(phone, name, text);
  const row = (label: string) => phone.getByRole('row', { name: label }).getByRole('cell');
  await expect(row('Days finished')).toHaveText(['12']);
  await expect(row('Answers')).toHaveText([String(past.attempts.length)]);
  await expect(row('Voice recordings')).toHaveText(['1']);
  await part(phone).getByRole('button', { name: 'Restore', exact: true }).click();
  await expect(part(phone)).toContainText('Restored. Day 13 is next.');
  await phone.getByRole('link', { name: 'Go to Today' }).click();
  await expect(phone.getByRole('link', { name: 'Start Day 13' })).toBeVisible();
  await phone.reload();
  await expect(phone.getByRole('link', { name: 'Start Day 13' })).toBeVisible();

  const plain = async (p: Page, table: string) => (await saved(p, table)).map(({ id, ...rest }) => JSON.stringify([typeof id === 'string' ? id : 0, Object.entries(rest).sort()])).sort();
  for (const table of ['lessonProgress', 'cards', 'attempts', 'studyTime', 'assessments', 'notes']) expect(await plain(phone, table)).toEqual(await plain(page, table));
  const bytes = await phone.evaluate(() => new Promise((resolve) => {
    const open = indexedDB.open('espanol');
    open.onsuccess = () => { const all = open.result.transaction('recordings').objectStore('recordings').getAll(); all.onsuccess = () => resolve([...new Uint8Array(all.result[0].bytes)]); };
  }));
  expect(bytes).toEqual([0, 127, 128, 255]);
  await second.close();
});

test('two devices can be combined, and it can be undone', async ({ page }) => {
  await enter(page, { done: 3 });
  await visit(page, '/settings');
  const { text } = await saveBackup(page);
  await seed(page, { lessonProgress: [{ day: 4, startedAt: 4, completedAt: 4, step: 'finish', activeSeconds: 60 }, { day: 5, startedAt: 9, step: 'g1', activeSeconds: 60 }] });
  const file = JSON.parse(text);
  file.rows.lessonProgress = [{ day: 6, startedAt: 6, completedAt: 6, step: 'finish', activeSeconds: 60 }, { day: 500 }];
  await choose(page, 'espanol-1.json', JSON.stringify(file));
  await expect(part(page)).toContainText('1 entry in the file can’t be read and will be left out.');
  const row = page.getByRole('row', { name: 'Days finished' }).getByRole('cell');
  await expect(row).toHaveText(['1', '4']);
  await part(page).getByRole('button', { name: 'Restore', exact: true }).click();
  await expect(part(page)).toContainText('Restored. Day 5 is next.');
  expect((await saved(page, 'lessonProgress')).map((p) => p.day)).toEqual([1, 2, 3, 4, 5, 6]);

  await choose(page, 'espanol-1.json', JSON.stringify(file));
  await part(page).getByRole('radio', { name: 'Replace it' }).check();
  await part(page).getByRole('button', { name: 'Replace and restore' }).click();
  await expect(part(page)).toContainText('Restored. Day 1 is next.');
  await expect(part(page).getByRole('listitem')).toHaveCount(2);
  await part(page).getByRole('button', { name: /^Go back to this/ }).first().click();
  await expect(part(page)).toContainText('Done. What you had a moment ago is now at the top of the list.');
  expect((await saved(page, 'lessonProgress')).map((p) => p.day)).toEqual([1, 2, 3, 4, 5, 6]);
});

test('a file that can’t be used explains itself and changes nothing', async ({ page }) => {
  await enter(page, { done: 3 });
  await visit(page, '/settings/backup');
  const before = await saved(page, 'lessonProgress');
  const { text } = await saveBackup(page);
  for (const [body, message] of [['my shopping list', 'isn’t an ESPAÑOL backup'], [text.slice(0, -30), 'damaged or incomplete'], [text.replace('"format":1', '"format":2'), 'newer version']] as const) {
    await choose(page, 'x.json', body);
    await expect(part(page).getByRole('alert')).toContainText(message);
  }
  // A good file afterwards clears the message, and cancelling leaves everything alone.
  await choose(page, 'x.json', text);
  await expect(part(page).getByRole('alert')).toHaveCount(0);
  await part(page).getByRole('button', { name: 'Cancel' }).click();
  expect(await saved(page, 'lessonProgress')).toEqual(before);
});

test('on iPhone and iPad the backup goes to the Share sheet', async ({ page }, { project }) => {
  test.skip(!['iphone', 'ipad'].includes(project.name), 'Computers download the file instead.');
  await page.addInitScript(() => {
    let refuse = ['NotAllowedError', 'AbortError'];
    Object.assign(navigator, { canShare: () => true, share: async ({ files }: { files: File[] }) => {
      const why = refuse.shift();
      if (why) throw new DOMException('', why);
      (window as unknown as { shared: string }).shared = `${files[0]!.name} ${files[0]!.type}`;
    } });
  });
  await enter(page, { done: 2 });
  await visit(page, '/settings/backup');
  await part(page).getByRole('button', { name: 'Save a backup' }).click();
  await part(page).getByRole('button', { name: 'Save the file' }).click();
  await expect(part(page)).toContainText('Nothing was saved.');
  await expect(part(page)).not.toContainText('Last backup:');
  await part(page).getByRole('button', { name: 'Save a backup' }).click();
  await expect(part(page)).toContainText('Last backup:');
  expect(await page.evaluate(() => (window as unknown as { shared: string }).shared)).toMatch(/^espanol-.*\.json application\/json$/);
});

test('someone who began in Safari is shown once how to keep their progress', async ({ page }, { project }) => {
  await enter(page, { done: 2 });
  const strip = page.getByRole('region', { name: 'Keep your progress safe' });
  if (project.name === 'mac-chrome') { await expect(strip).toHaveCount(0); return; }
  await strip.getByRole('link', { name: 'Show me how' }).click();
  const steps = page.getByRole('region', { name: 'Use it like an app' }).getByRole('listitem');
  await expect(steps).toHaveCount(4);
  await expect(steps.nth(1)).toContainText(project.name === 'mac-safari' ? 'Add to Dock' : 'Add to Home Screen');
  await visit(page, '/');
  await strip.getByRole('button', { name: 'Not now' }).click();
  await page.reload();
  await expect(page.getByRole('heading', h1)).toBeVisible();
  await expect(strip).toHaveCount(0);
});

test('a browser that offers to install the app gets a button for it', async ({ page }, { project }) => {
  test.skip(project.name !== 'mac-chrome', 'Only this browser makes the offer.');
  await enter(page);
  await visit(page, '/settings/app');
  await page.evaluate(() => dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => { document.title = 'asked'; }, userChoice: Promise.resolve({ outcome: 'accepted' }) })));
  await page.getByRole('button', { name: 'Install ESPAÑOL' }).click();
  await expect(page).toHaveTitle('asked');
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  await expect(page.getByText('You’re using the installed app.')).toBeVisible();
});

for (const theme of ['dark', 'light']) {
  test(`accessibility checks pass while restoring, and nothing is too wide, in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, { done: 3, theme });
    await visit(page, '/settings/backup');
    const { text } = await saveBackup(page);
    await choose(page, 'x.json', text);
    await part(page).getByRole('radio', { name: 'Replace it' }).check();
    expect(await axeProblems(page)).toEqual([]);
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: 320, height: size.height });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.setViewportSize(size);
    await part(page).getByRole('button', { name: 'Replace and restore' }).click();
    await expect(part(page)).toContainText('Restored.');
    expect(await axeProblems(page)).toEqual([]);
  });
}
