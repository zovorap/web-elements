// Serves the demo and rebuilds the elements on every change, so the page always shows the latest source.
import { spawn } from 'node:child_process';
import { basename, resolve, sep } from 'node:path';
import { createServer } from 'vite';

// npm runs this from the package folder.
const source = resolve('src');
const stencil = resolve('node_modules/@stencil/core/bin/stencil');

// The build writes these into src itself, and tests don't affect the page.
const isIgnored = file =>
  ['readme.md', 'components.d.ts'].includes(basename(file)) ||
  /[\\/]test[\\/]/.test(file);

let isBuilding = false;
let hasChangedMeanwhile = false;

// Runs a full build each time. Stencil's own watch mode is a little faster, but its partial
// rebuilds drop the CSS custom properties from the docs that the demo and the readmes use.
function build() {
  if (isBuilding) {
    hasChangedMeanwhile = true;

    return;
  }

  isBuilding = true;

  spawn(process.execPath, [stencil, 'build', '--prod'], {
    stdio: 'inherit',
  }).on('exit', () => {
    isBuilding = false;

    if (hasChangedMeanwhile) {
      hasChangedMeanwhile = false;
      build();
    }
  });
}

// Vite reloads the page by itself when a built file that the demo imports changes.
const server = await createServer();
await server.listen();
server.printUrls();

let timer;
server.watcher.add(source);

server.watcher.on('all', (_event, file) => {
  // Editors can save several files at once, so wait a moment before building.
  if (!resolve(file).startsWith(source + sep) || isIgnored(file)) {
    return;
  }

  clearTimeout(timer);
  timer = setTimeout(build, 100);
});
