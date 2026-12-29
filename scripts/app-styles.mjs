// Builds app.css next to theme.css. Stencil only supports one global stylesheet, so this one is made here.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'sass-embedded';
import { sassImporter } from './aliases.mjs';

const importer = {
  findFileUrl(url) {
    const match = sassImporter(url);

    return match && pathToFileURL(match.file);
  },
};

/** An output target for Stencil, so that every build makes the file. */
export const appStyles = {
  type: 'custom',
  name: 'app-styles',

  async generator(_config, { fs }) {
    const { css } = compile('src/assets/styles/app.scss', {
      importers: [importer],
      style: 'compressed',
    });

    // Goes through Stencil, because it empties dist at the end of a build and would delete the file.
    await fs.writeFile(resolve('dist/web-elements/app.css'), css);
  },
};
