import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** Every test fails if the page reports an error, unless it expects one. */
export const test = base.extend<{ problems: string[] }>({
  problems: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    await use(problems);
    expect(problems).toEqual([]);
  }, { auto: true }],
});
export { expect };

/** Opens the app as someone who has finished the introduction and the first `done` days. */
export async function enter(page: Page, { done = 0, route = '/', theme = 'dark' } = {}) {
  await page.goto('./#/course');
  // The phases appear once the app has opened its database.
  await expect(page.getByRole('button', { name: /Foundations/ })).toBeVisible();
  await page.evaluate(async ({ done, theme }) => {
    localStorage.setItem('espanol.preferences', JSON.stringify({ look: 2, theme, welcomed: true }));
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('espanol');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const saving = open.result.transaction('lessonProgress', 'readwrite');
        for (let day = 1; day <= done; day++) saving.objectStore('lessonProgress').put({ day, startedAt: day, completedAt: day, step: 'finish', activeSeconds: 3600 });
        saving.oncomplete = () => { open.result.close(); resolve(); };
        saving.onerror = () => reject(saving.error);
      };
    });
  }, { done, theme });
  // Changed quietly, so the page that is still open doesn't react to it before the reload.
  await page.evaluate((to) => history.replaceState(null, '', `#${to}`), route);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/** Moves to another address without reloading. */
export async function visit(page: Page, route: string) {
  await page.evaluate((to) => { location.hash = to; }, route);
}

export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Adds rows straight into the app's database, as if they had been saved on earlier days, then reopens the page. */
export async function seed(page: Page, tables: Record<string, object[]>) {
  await page.evaluate((tables) => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('espanol');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const saving = open.result.transaction(Object.keys(tables), 'readwrite');
      for (const [table, rows] of Object.entries(tables)) for (const row of rows) saving.objectStore(table).put(row);
      saving.oncomplete = () => { open.result.close(); resolve(); };
      saving.onerror = () => reject(saving.error);
    };
  }), tables);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/** Everything axe finds wrong with the page, once everything but the clouds has stopped moving. */
export async function axeProblems(page: Page) {
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.failureSummary}`).join(' | ')}`);
}

/** Everything saved in one table. */
export const saved = <T = Record<string, unknown>>(page: Page, table: string) => page.evaluate((table) => new Promise<T[]>((resolve, reject) => {
  const open = indexedDB.open('espanol');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const rows = open.result.transaction(table).objectStore(table).getAll();
    rows.onsuccess = () => { open.result.close(); resolve(rows.result as T[]); };
    rows.onerror = () => reject(rows.error);
  };
}), table);
