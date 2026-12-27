import { defineConfig, devices } from '@playwright/test';

/** Runs against the built site, in the browser engines and sizes it is meant for. Set SITE to test a published copy instead. */
const site = process.env.SITE;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: '60%',
  reporter: [['line']],
  // The service worker has its own tests, in offline.spec.ts. Elsewhere it would only hide which file came from where.
  use: { baseURL: site ?? 'http://localhost:4173/', serviceWorkers: 'block' },
  ...(site ? {} : { webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: false } }),
  projects: [
    { name: 'iphone', use: devices['iPhone 15'] },
    { name: 'ipad', use: devices['iPad (gen 11)'] },
    { name: 'mac-safari', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'mac-chrome', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 }, launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } },
  ],
});
