// Lets scripts import an SCSS file as text: import styles from '@styles/message/html.scss?inline'.
// Vite, which runs the tests, has this itself. Stencil only loads the styles of elements.
import { sassImporter } from './aliases.mjs';
import { compileStyles } from './compile-styles.mjs';

const SUFFIX = '?inline';

/** A Rollup plugin for `rollupPlugins` in the Stencil config. */
export const inlineStyles = {
  name: 'inline-styles',

  resolveId(id) {
    return id.endsWith(SUFFIX) ? (sassImporter(id)?.file ?? null) : null;
  },

  load(id) {
    if (!id.endsWith(SUFFIX)) {
      return null;
    }

    const css = compileStyles(id.slice(0, -SUFFIX.length));

    return `export default ${JSON.stringify(css)};`;
  },
};
