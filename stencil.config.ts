import type { Config } from '@stencil/core';
import { sass } from '@stencil/sass';
import { sassImporter } from './scripts/aliases.mjs';
import { appStyles } from './scripts/app-styles.mjs';
import { componentFiles } from './scripts/component-files.mjs';
import { entry } from './scripts/entry.mjs';
import { inlineStyles } from './scripts/inline-styles.mjs';
import { singleModules } from './scripts/single-modules.mjs';
import { styleFiles } from './scripts/style-files.mjs';

export const config: Config = {
  namespace: 'web-elements',
  plugins: [sass({ importer: sassImporter })],
  rollupPlugins: { before: [inlineStyles, singleModules] },
  // Becomes dist/web-elements/web-elements.css, which npm users import as theme.css.
  globalStyle: 'src/assets/styles/styles.scss',
  // These styles belong on the page. Elements inherit the theme variables and don't need their own copy.
  extras: { addGlobalStyleToComponents: false },
  outputTargets: [
    // Lazy-loaded build: one script tag registers every element. Stencil reads the loader path from dist.
    // Without a collection, which is the source for other Stencil apps to build themselves. Our class fields don't
    // work that way, and such an app would use it for every import. Now it uses the built elements, like any other app.
    { type: 'dist', esmLoaderPath: '../loader', collectionDir: null },
    // One importable module per element, for bundlers.
    {
      type: 'dist-custom-elements',
      dir: 'dist/components',
      customElementsExportBehavior: 'auto-define-custom-elements',
      externalRuntime: false,
      generateTypeDeclarations: true,
    },
    // Makes dist/web-elements/app.css, which npm users import as app.css.
    appStyles,
    // Makes dist/main.js, which npm users import services such as toastService from.
    entry,
    // Makes components/, for build tools that don't read `exports` in package.json.
    componentFiles,
    // Makes theme.css and app.css in the root, for the same build tools.
    styleFiles,
    { type: 'docs-readme', footer: '' },
    // Read by the demo page to build its reference tables and controls.
    { type: 'docs-json', file: 'demo/generated/docs.json' },
    {
      type: 'docs-custom-elements-manifest',
      file: 'dist/custom-elements.json',
    },
  ],
};
