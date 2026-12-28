import AxeBuilder from '@axe-core/playwright';
import { syllabus } from '../../content/syllabus/index.ts';
import { enter, expect, overflow, test, visit } from './helpers.ts';

const h1 = { level: 1 } as const;

test('a first visit goes through the introduction once', async ({ page }, { project }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'ESPAÑOL' })).toBeVisible();
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page.getByRole('heading', { name: 'What 120 hours can do' })).toBeFocused();
  await page.getByRole('link', { name: 'Next' }).click();
  if (project.name !== 'mac-chrome') {
    // In Safari the installed app starts empty, so installing comes first.
    await expect(page.getByRole('heading', { name: 'Install it before you start' })).toBeFocused();
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await page.getByRole('link', { name: 'Next' }).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('radio', { name: 'Slow' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Where your progress lives' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Slow' })).toBeChecked();
  await page.goForward();
  await page.getByRole('button', { name: 'Go to Today' }).click();
  await expect(page.getByRole('heading', { ...h1, name: 'Hola' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { ...h1, name: 'Hola' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await visit(page, '/settings');
  await expect(page.getByRole('radio', { name: 'Slow' })).toBeChecked();
});

test('asking for protection reports what the browser answered', async ({ page }, { project }) => {
  await page.goto(project.name === 'mac-chrome' ? './#/welcome/4' : './#/welcome/5');
  const status = page.getByRole('status');
  await expect(status).not.toBeEmpty();
  const ask = page.getByRole('button', { name: 'Protect my progress' });
  if (!(await ask.isVisible())) return;
  await ask.click();
  await expect(ask).toBeHidden();
  const granted = await page.evaluate(() => navigator.storage.persisted());
  await expect(status).toContainText(granted ? 'Protected.' : 'The browser said no');
});

test('saved progress decides where you are, and survives a reload', async ({ page }) => {
  await enter(page, { done: 25 });
  for (let i = 0; i < 2; i++) {
    await expect(page.getByRole('link', { name: 'Open Day 26' })).toBeVisible();
    await page.reload();
  }
  await page.getByRole('link', { name: 'Course' }).click();
  await expect(page.getByRole('button', { name: /Foundations.*20 done/ })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('button', { name: /Building sentences.*5 done/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[aria-current=step]')).toContainText('26');
  await page.getByRole('button', { name: /Foundations/ }).click();
  await page.getByRole('link', { name: /Day 7 / }).click();
  await expect(page.getByRole('heading', { ...h1, name: 'Un libro, una mesa' })).toBeFocused();
  await expect(page.getByText('Lesson, done.')).toBeVisible();
});

test('finishing all 120 days has its own ending', async ({ page }) => {
  await enter(page, { done: 120 });
  await expect(page.getByRole('heading', { ...h1, name: 'Lo hiciste.' })).toBeVisible();
  await expect(page.getByText('All 120 days.')).toBeVisible();
  await page.getByRole('link', { name: 'Open the course' }).click();
  await expect(page.getByRole('button', { name: /Real-world practice.*20 done/ })).toBeVisible();
});

test('all 120 days open, fit the screen and show their own plan', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page);
  for (const plan of syllabus.days) {
    await visit(page, `/day/${plan.day}`);
    await expect(page.getByRole('heading', h1)).toHaveText(plan.title.es);
    await expect(page.getByText(plan.writing, { exact: true })).toBeAttached();
    if (plan.words.length) await expect(page.getByRole('region', { name: 'New words' }).getByRole('listitem')).toHaveCount(plan.words.length);
    expect(await overflow(page), `Day ${plan.day} is wider than the screen`).toBeLessThanOrEqual(0);
  }
});

test('nothing is wider than the screen, down to the smallest phones', async ({ page }) => {
  await enter(page, { done: 36 });
  const longest = ['/', '/course', '/practice', '/practice/words', '/practice/speaking', '/progress', '/settings', '/day/90', '/day/37', '/day/119', '/day/12', '/nowhere', '/welcome', '/welcome/2', '/welcome/3', '/welcome/4'];
  for (const width of [320, 375, 430, 767, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    for (const route of longest) {
      await visit(page, route);
      await expect(page.getByRole('heading', h1)).toBeVisible();
      expect(await overflow(page), `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('wrong addresses explain themselves', async ({ page }) => {
  await enter(page);
  for (const route of ['/day/0', '/day/121', '/day/hola', '/nowhere']) {
    await visit(page, route);
    await expect(page.getByRole('heading', { name: 'There’s no page at this address' })).toBeVisible();
  }
  await page.getByRole('link', { name: 'Open the course' }).click();
  await expect(page.getByRole('heading', { name: 'The 120 days' })).toBeVisible();
  await visit(page, '/welcome/9');
  await expect(page.getByRole('heading', { name: 'ESPAÑOL' })).toBeVisible();
});

test('days link to their neighbours', async ({ page }) => {
  await enter(page, { route: '/day/1' });
  const days = page.getByRole('navigation', { name: 'Days' });
  await expect(days.getByRole('link')).toHaveCount(2);
  await days.getByRole('link', { name: 'Day 2' }).click();
  await expect(page.getByRole('heading', { ...h1, name: 'Me llamo…' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await visit(page, '/day/120');
  await expect(days.getByRole('link')).toHaveCount(2);
});

test('recordings play, stop and finish', async ({ page, browserName }) => {
  test.skip(browserName === 'chromium', 'The test build of Chromium has no AAC decoder. Chrome itself does.');
  await enter(page, { route: '/day/1' });
  await page.getByRole('button', { name: 'Play hola', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Stop hola', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play hola', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Play Buenos días, Diego.' }).click();
  await page.getByRole('button', { name: 'Stop Buenos días, Diego.' }).click();
  await expect(page.getByRole('button', { name: /^Stop/ })).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a recording that can’t load says so', async ({ page, problems }) => {
  await page.route('**/*.m4a', (route) => route.abort());
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await enter(page, { route: '/day/1' });
  await page.getByRole('button', { name: 'Play hola', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Won’t play. Try again.');
  problems.length = 0; // The blocked download is reported as an error, as it should be.
});

test('without a recording, the device’s own voice reads the line', async ({ page, problems }) => {
  await page.route('**/*.m4a', (route) => route.abort());
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, { said, SpeechSynthesisUtterance: class { text: string; constructor(text: string) { this.text = text; } } });
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'es-MX', name: 'Test', voiceURI: 'test', localService: true }], cancel() {}, speak: (line: { text: string }) => said.push(line.text) } });
  });
  await enter(page, { route: '/day/1' });
  await page.getByRole('button', { name: 'Play hola', exact: true }).click();
  await expect(page.getByText('Read by your device')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual(['hola']);
  problems.length = 0; // The blocked download is reported as an error, as it should be.
});

test('blocked storage is announced and the app still opens', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('espanol.preferences', '{"welcomed":true}');
    Object.defineProperty(IDBFactory.prototype, 'open', { value() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto('./');
  await expect(page.getByRole('alert')).toContainText('can’t save your progress');
  await expect(page.getByRole('heading', { ...h1, name: 'Hola' })).toBeVisible();
});

test('damaged settings fall back to the defaults', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('espanol.preferences', '{broken'));
  await page.goto('./#/settings');
  await expect(page.getByRole('radio', { name: 'Light' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Natural' })).toBeChecked();
});

test('everything works from the keyboard', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari leaves links out of the Tab order unless the user turns that on.');
  await enter(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Start Day 1' })).toBeFocused();
  await visit(page, '/course');
  const band = page.getByRole('button', { name: /Everyday communication/ });
  await band.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: /Day 41 / })).toBeVisible();
  await visit(page, '/settings');
  await page.getByRole('radio', { name: 'Light' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

const AREAS = {
  'the main pages': ['/', '/course', '/practice', '/practice/words', '/practice/speaking', '/progress', '/settings', '/nowhere'],
  'the introduction': ['/welcome', '/welcome/2', '/welcome/3', '/welcome/4'],
  'every phase': ['/day/1', '/day/21', '/day/41', '/day/61', '/day/81', '/day/101'],
};
for (const theme of ['dark', 'light']) {
  for (const [area, routes] of Object.entries(AREAS)) {
    test(`accessibility checks pass on ${area} in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await enter(page, { theme });
      for (const route of routes) {
        await visit(page, route);
        await expect(page.getByRole('heading', h1)).toBeVisible();
        if (route === '/day/1') await expect(page.getByRole('button', { name: 'Play hola', exact: true })).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${route}: ${v.id} ${v.nodes.map((n) => `${n.target} ${n.failureSummary}`).join(' | ')}`)).toEqual([]);
      }
    });
  }
}
