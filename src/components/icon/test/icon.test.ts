import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import { icons } from '@components/icon/icon.const';
import type { IconName } from '@components/icon/icon.model';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const icon = root.querySelector('zwe-icon')!;

  return { icon, path: icon.shadowRoot!.querySelector('path')! };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['decorative', '<zwe-icon name="check"></zwe-icon>'],
    ['labelled', '<zwe-icon name="check" label="Done"></zwe-icon>'],
    ['unknown name', '<zwe-icon name="nope"></zwe-icon>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { icon } = await mount(html);
    expect(icon).toMatchSnapshot();
  });
});

describe('drawings', () => {
  it.each(Object.keys(icons))('fits the grid: %s', async name => {
    const { path } = await mount(`<zwe-icon name="${name}"></zwe-icon>`);
    const { x, y, width, height } = path.getBBox();
    expect(path.getTotalLength()).toBeGreaterThan(0);
    // The line is 2 wide, so its middle stays 1 away from the edge.
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(0.99);
    expect(Math.max(x + width, y + height)).toBeLessThanOrEqual(23.01);
  });

  it('changes with the name', async () => {
    const { icon, path } = await mount('<zwe-icon name="plus"></zwe-icon>');
    icon.name = 'minus' satisfies IconName;
    await settle();
    expect(path.getAttribute('d')).toBe(icons.minus);
  });
});

describe('style', () => {
  it('follows the text around it', async () => {
    const { icon, path } = await mount(
      '<p style="color: rgb(1, 2, 3); font-size: 40px"><zwe-icon name="x"></zwe-icon></p>',
    );
    expect(getComputedStyle(path).stroke).toBe('rgb(1, 2, 3)');
    expect(icon.offsetWidth).toBe(40);
    expect(icon.offsetHeight).toBe(40);
  });

  it('can be restyled from outside', async () => {
    const { path } = await mount(
      '<zwe-icon name="x" style="stroke: rgb(1, 2, 3); stroke-width: 1"></zwe-icon>',
    );
    expect(getComputedStyle(path).stroke).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(path).strokeWidth).toBe('1px');
  });
});
