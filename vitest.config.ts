import { stencilVitestPlugin } from '@stencil/vitest/plugin';
import { playwright } from '@vitest/browser-playwright';
import { type Plugin, defineConfig } from 'vitest/config';
import { aliases } from './scripts/aliases.mjs';

const STYLES = '\0element-styles:';

/**
 * Loads an element's SCSS. The Stencil plugin imports it as `accordion.scss?tag=…` and expects a function
 * that returns the CSS, but on its own it only supports plain CSS files.
 */
const elementStyles: Plugin = {
  name: 'element-styles',
  enforce: 'pre',

  async resolveId(id, importer) {
    if (!id.includes('.scss?tag=')) {
      return null;
    }

    const file = await this.resolve(id.split('?')[0], importer);

    return file && `${STYLES}${file.id}.js`;
  },

  load(id) {
    if (!id.startsWith(STYLES)) {
      return null;
    }

    const file = id.slice(STYLES.length, -'.js'.length);

    return `import css from ${JSON.stringify(`${file}?inline`)};\nexport default () => css;`;
  },
};

// Tests run in a real browser. The plugins compile the elements from src on the fly, so no build is needed.
export default defineConfig({
  plugins: [elementStyles, stencilVitestPlugin({ css: true })],
  resolve: { alias: aliases },
  // Vite would otherwise find this only during the first run, and reload the page in the middle of it.
  optimizeDeps: { include: ['@stencil/core/internal/client'] },
  test: {
    include: ['src/**/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: {
          executablePath: process.env.CHROMIUM_PATH || undefined,
        },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
