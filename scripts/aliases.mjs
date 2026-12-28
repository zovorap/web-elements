// Path aliases such as @components and @theme. They are listed once, under `paths` in tsconfig.json.
// TypeScript and Stencil read them there. This file passes them on to Vite, Vitest and Sass.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { compilerOptions } = JSON.parse(readFileSync('tsconfig.json', 'utf8'));

/** For `resolve.alias` in Vite and Vitest. */
export const aliases = Object.entries(compilerOptions.paths).map(
  ([alias, [path]]) => ({
    find: alias.replace('/*', ''),
    // Sass and Vite want forward slashes, also on Windows.
    replacement: resolve(path.replace('/*', '')).replaceAll('\\', '/'),
  }),
);

/** For @stencil/sass. Returns null for paths without an alias, so Sass looks them up itself. */
export function sassImporter(url) {
  const match = aliases.find(({ find }) => url.startsWith(`${find}/`));

  return match
    ? { file: match.replacement + url.slice(match.find.length) }
    : null;
}
