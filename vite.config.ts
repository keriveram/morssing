import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

// The web demo is served from https://keriveram.github.io/morssing/,
// while the Android build (Capacitor) loads assets from the app root.
export default defineConfig(({ mode }) => ({
  base: mode === 'android' ? './' : '/morssing/',
  plugins: [preact()],
  build: {
    outDir: 'dist',
    sourcemap: mode !== 'android',
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
}));
