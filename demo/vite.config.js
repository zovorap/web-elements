import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { name, version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

export default defineConfig({
  base: './',
  build: { outDir: '../demo-dist', emptyOutDir: true },
  define: {
    __PACKAGE__: JSON.stringify(name),
    __VERSION__: JSON.stringify(version),
  },
});
