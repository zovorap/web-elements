// Builds theme.css and app.css in the root of the package. Each one points to the real stylesheet in dist.
// Older build tools, such as Stencil 4.21, don't read `exports` in package.json. They look for
// `@zovorap/web-elements/theme.css` as a real file.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FILES = { 'theme.css': 'web-elements.css', 'app.css': 'app.css' };

/** An output target for Stencil, so that every build makes the files. */
export const styleFiles = {
  type: 'custom',
  name: 'style-files',

  generator() {
    for (const [name, source] of Object.entries(FILES)) {
      writeFileSync(
        resolve(name),
        `@import "./dist/web-elements/${source}";\n`,
      );
    }

    return Promise.resolve();
  },
};
