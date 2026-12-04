import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
  version: string;
};

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /<repo>/ and locally.
  base: './',
  define: {
    // The version shown in the game comes from package.json: bump it with each release.
    __APP_VERSION__: JSON.stringify(version),
  },
  build: {
    target: 'es2022',
    // Two pages: the game, and the wiki built from the same game data.
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        wiki: fileURLToPath(new URL('./wiki.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'sim/**/*.test.ts'],
    environment: 'node',
    // CI machines are slower than a laptop: leave room before calling a test stuck.
    testTimeout: 15_000,
  },
});
