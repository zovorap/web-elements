// Turns the built demo into one HTML file that works without a server.
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../demo-dist/', import.meta.url);
const read = path => readFileSync(new URL(path, dir), 'utf8');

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

writeFileSync(new URL('single.html', dir), html);
