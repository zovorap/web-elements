// Checks the files that npm would publish for imports that only work in this repository, such as @styles/….
// Run it after a build.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { aliases } from './aliases.mjs';

const IMPORT = /\b(?:from|import)\s*\(?\s*["']([^"'\n]+)["']/g;

const [{ files }] = JSON.parse(
  execSync('npm pack --dry-run --json --ignore-scripts', { encoding: 'utf8' }),
);

// The package has no dependencies, so its scripts can only import their own files. Types may also use Stencil's.
const isBroken = (path, id) =>
  path.endsWith('.d.ts')
    ? aliases.some(({ find }) => id.startsWith(`${find}/`))
    : !/^\.{1,2}\//.test(id);

const broken = files
  .map(({ path }) => path)
  .filter(path => /\.(js|mjs|d\.ts)$/.test(path))
  .flatMap(path =>
    [...readFileSync(path, 'utf8').matchAll(IMPORT)]
      .map(([, id]) => id)
      .filter(id => isBroken(path, id))
      .map(id => `${path}: ${id}`),
  );

if (broken.length) {
  console.error(
    `These imports don't work for npm users:\n${broken.join('\n')}`,
  );
  process.exit(1);
}

console.log(`Checked the imports of ${files.length} files.`);
