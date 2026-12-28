// Serves the demo and rebuilds the elements on every change, so the page always shows the latest source.
import { spawn } from 'node:child_process';
import { basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const path = to => fileURLToPath(new URL(to, import.meta.url));

// The build writes these into src itself, and tests don't affect the page.
const ignored = file =>
  ['readme.md', 'components.d.ts'].includes(basename(file)) ||
  /[\\/]test[\\/]/.test(file);

let building = false;
let changedMeanwhile = false;

// Runs a full build each time. Stencil's own watch mode is a little faster, but its partial
// rebuilds drop the CSS custom properties from the docs that the demo and the readmes use.
function build() {
  if (building) {
    changedMeanwhile = true;

    return;
  }

  building = true;
  const stencil = path('../node_modules/@stencil/core/bin/stencil');

  spawn(process.execPath, [stencil, 'build', '--prod'], {
    cwd: path('..'),
    stdio: 'inherit',
  }).on('exit', () => {
    building = false;

    if (changedMeanwhile) {
      changedMeanwhile = false;
      build();
    }
  });
}

// Vite reloads the page by itself when a built file that the demo imports changes.
const server = await createServer({ root: path('../demo') });
await server.listen();
server.printUrls();

let timer;
server.watcher.add(path('../src'));

server.watcher.on('all', (_event, file) => {
  // Editors can save several files at once, so wait a moment before building.
  if (relative(path('../src'), file).startsWith('..') || ignored(file)) {
    return;
  }

  clearTimeout(timer);
  timer = setTimeout(build, 100);
});
