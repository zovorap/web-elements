import type { Config } from '@stencil/core';
import { sass } from '@stencil/sass';

export const config: Config = {
  namespace: 'web-elements',
  plugins: [sass()],
  // Becomes dist/web-elements/web-elements.css, which npm users import as theme.css.
  globalStyle: 'src/theme/theme.scss',
  // The theme belongs on the page. Elements inherit its variables and don't need their own copy.
  extras: { addGlobalStyleToComponents: false },
  outputTargets: [
    // Lazy-loaded build: one script tag registers every element.
    { type: 'dist', esmLoaderPath: '../loader' },
    // One importable module per element, for bundlers.
    {
      type: 'dist-custom-elements',
      dir: 'dist/components',
      customElementsExportBehavior: 'auto-define-custom-elements',
      externalRuntime: false,
      generateTypeDeclarations: true,
    },
    { type: 'docs-readme', footer: '' },
    // Read by the demo page to build its reference tables and controls.
    { type: 'docs-json', file: 'demo/generated/docs.json' },
    {
      type: 'docs-custom-elements-manifest',
      file: 'dist/custom-elements.json',
    },
  ],
};
