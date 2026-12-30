import { pathToFileURL } from 'node:url';
import { compile } from 'sass-embedded';
import { sassImporter } from './aliases.mjs';

const importer = {
  findFileUrl(url) {
    const match = sassImporter(url);

    return match && pathToFileURL(match.file);
  },
};

/** Turns an SCSS file into CSS, for styles that Stencil doesn't build itself. */
export function compileStyles(file) {
  return compile(file, { importers: [importer], style: 'compressed' }).css;
}
