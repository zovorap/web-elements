// Builds dist/main.js, which npm users get from `import … from '@zovorap/web-elements'`.
// The file that Stencil makes for that has our services, but doesn't register the elements they need.
import { resolve } from 'node:path';

/** An output target for Stencil, so that every build makes the file. */
export const entry = {
  type: 'custom',
  name: 'entry',

  async generator(_config, { fs }) {
    // Goes through Stencil, because it empties dist at the end of a build and would delete the file.
    await fs.writeFile(
      resolve('dist/main.js'),
      `import './components/zwe-dialog.js';\nimport './components/zwe-toast.js';\nexport { dialogService, formService, toastService } from './components/index.js';\n`,
    );
  },
};
