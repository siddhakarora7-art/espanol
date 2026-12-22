import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the site works under any GitHub Pages sub-path.
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
});
