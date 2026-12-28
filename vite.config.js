import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { aliases } from './scripts/aliases.mjs';

// Serves and builds the demo page.
export default defineConfig({
  root: 'demo',
  base: './',
  resolve: { alias: aliases },
  build: { outDir: resolve('demo-dist'), emptyOutDir: true },
  define: {
    __PACKAGE__: JSON.stringify(pkg.name),
    __VERSION__: JSON.stringify(pkg.version),
  },
});
