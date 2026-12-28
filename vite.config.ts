import { readdirSync, statSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

/** Lists the recordings in public/audio, so the app knows what there is to download and how big it is. */
function recordings(): Plugin {
  const id = '\0virtual:recordings';
  return {
    name: 'recordings',
    resolveId: (source) => (source === 'virtual:recordings' ? id : undefined),
    load(asked) {
      if (asked !== id) return;
      const phases = readdirSync('public/audio').filter((name) => /^p\d$/.test(name)).map((name) => {
        const files = readdirSync(`public/audio/${name}`).filter((file) => file.endsWith('.m4a')).sort();
        return [Number(name[1]), { ids: files.map((file) => file.slice(0, -4)), bytes: files.reduce((sum, file) => sum + statSync(`public/audio/${name}/${file}`).size, 0) }];
      });
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(Object.fromEntries(phases)))})`;
    },
  };
}

export default defineConfig({
  // Relative asset paths, so the site works under any GitHub Pages sub-path.
  base: './',
  plugins: [
    react(), tailwindcss(), recordings(),
    VitePWA({
      strategies: 'injectManifest', srcDir: 'src', filename: 'sw.ts', injectRegister: false,
      injectManifest: { globPatterns: ['**/*.{html,js,css,woff2,svg,png,webp,txt,md,webmanifest}'] },
      manifest: {
        name: 'ESPAÑOL', short_name: 'ESPAÑOL', description: 'A 120-day Spanish course that runs in your browser, online or offline.',
        lang: 'en', start_url: './', scope: './', id: './', display: 'standalone', background_color: '#1c4198', theme_color: '#1c4198', categories: ['education'],
        icons: [
          { src: 'icons/192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // The notices that the bundled libraries ask to be shipped with them.
  build: { license: { fileName: 'licences/software.md' } },
  test: { include: ['tests/**/*.test.ts'] },
});
