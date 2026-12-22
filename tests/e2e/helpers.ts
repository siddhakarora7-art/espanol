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
    localStorage.setItem('espanol.preferences', JSON.stringify({ theme, welcomed: true }));
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('espanol');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const saving = open.result.transaction('lessonProgress', 'readwrite');
        for (let day = 1; day <= done; day++) saving.objectStore('lessonProgress').put({ day, startedAt: day, completedAt: day, block: 5, step: 0, activeSeconds: 3600 });
        saving.oncomplete = () => { open.result.close(); resolve(); };
        saving.onerror = () => reject(saving.error);
      };
    });
  }, { done, theme });
  await page.goto(`./#${route}`);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/** Moves to another address without reloading. */
export async function visit(page: Page, route: string) {
  await page.evaluate((to) => { location.hash = to; }, route);
}

export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
