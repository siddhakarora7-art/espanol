import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the site works under any GitHub Pages sub-path.
  base: './',
  plugins: [react(), tailwindcss()],
  // The notices that the bundled libraries ask to be shipped with them.
  build: { license: { fileName: 'licences/software.md' } },
  test: { include: ['tests/**/*.test.ts'] },
});
