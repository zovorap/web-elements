// Turns the built demo into one HTML file that works without a server.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const inDemo = path => resolve('demo-dist', path);
const read = path => readFileSync(inDemo(path), 'utf8');

const html = read('index.html')
  .replace(
    /<link rel="stylesheet"[^>]*href="(\.\/[^"]+)"[^>]*>/g,
    (_, path) => `<style>${read(path)}</style>`,
  )
  .replace(/<script type="module"[^>]*src="(\.\/[^"]+)"[^>]*><\/script>/g, '')
  .replace('</body>', () => {
    const [, path] = read('index.html').match(
      /<script type="module"[^>]*src="(\.\/[^"]+)"/,
    );

    return `<script type="module">${read(path).replaceAll('</script', '<\\/script')}</script></body>`;
  });

writeFileSync(inDemo('single.html'), html);
