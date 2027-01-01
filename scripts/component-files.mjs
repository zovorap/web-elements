// Builds components/, with one small file per element that points to the one in dist/components.
// Older build tools, such as Stencil 4.21, don't read `exports` in package.json. They look for
// `@zovorap/web-elements/components/zwe-accordion.js` as a real file.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** An output target for Stencil, so that every build makes the files. */
export const componentFiles = {
  type: 'custom',
  name: 'component-files',

  generator(_config, _compiler, { components }) {
    const folder = resolve('components');

    // Also removes the files of elements that no longer exist.
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder);

    for (const { tagName } of components) {
      const code = `export * from '../dist/components/${tagName}.js';\n`;

      writeFileSync(resolve(folder, `${tagName}.js`), code);
      writeFileSync(resolve(folder, `${tagName}.d.ts`), code);
    }

    return Promise.resolve();
  },
};
