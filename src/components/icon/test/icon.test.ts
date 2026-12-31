import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import { icons } from '@constants/icon.const';
import type { IconName } from '@models/icon.model';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const icon = root.querySelector('zwe-icon')!;

  return {
    icon,
    path: icon.shadowRoot!.querySelector('path')!,
    paths: [...icon.shadowRoot!.querySelectorAll('path')],
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['decorative', '<zwe-icon name="check"></zwe-icon>'],
    ['labelled', '<zwe-icon name="check" label="Done"></zwe-icon>'],
    ['solid', '<zwe-icon name="lock-solid"></zwe-icon>'],
    ['solid with a sign', '<zwe-icon name="info-solid"></zwe-icon>'],
    ['unknown name', '<zwe-icon name="nope"></zwe-icon>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { icon } = await mount(html);
    expect(icon).toMatchSnapshot();
  });
});

describe('drawings', () => {
  it.each(Object.keys(icons))('fits the grid: %s', async name => {
    const { paths } = await mount(`<zwe-icon name="${name}"></zwe-icon>`);

    for (const path of paths) {
      const { x, y, width, height } = path.getBBox();
      expect(path.getTotalLength()).toBeGreaterThan(0);
      // The line is 2 wide, so its middle stays 1 away from the edge.
      expect(Math.min(x, y)).toBeGreaterThanOrEqual(0.99);
      expect(Math.max(x + width, y + height)).toBeLessThanOrEqual(23.01);
    }
  });

  it('changes with the name', async () => {
    const { icon, path } = await mount('<zwe-icon name="plus"></zwe-icon>');
    icon.name = 'minus' satisfies IconName;
    await settle();
    expect(path.getAttribute('d')).toBe(icons.minus);
  });

  it.each(Object.keys(icons).filter(name => name.endsWith('-solid')))(
    'has an outlined icon too: %s',
    name => {
      expect(icons).toHaveProperty([name.replace('-solid', '')]);
    },
  );

  it('changes from solid to outlined and back', async () => {
    const { icon } = await mount('<zwe-icon name="info-solid"></zwe-icon>');
    const find = (selector: string) => icon.shadowRoot!.querySelector(selector);
    expect(find('mask')).not.toBeNull();
    icon.name = 'info';
    await settle();
    expect(find('mask')).toBeNull();
    expect(find('path')!.getAttribute('d')).toBe(icons.info);
    icon.name = 'star-solid';
    await settle();
    expect(find('.shape')!.getAttribute('d')).toBe(icons['star-solid'].shape);
    // Nothing is cut out of a star.
    expect(find('mask')).toBeNull();
    expect(find('g')!.hasAttribute('mask')).toBe(false);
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

  it('fills only the shape of a solid icon, with the color of the text', async () => {
    const { icon } = await mount(
      '<p style="color: rgb(1, 2, 3)"><zwe-icon name="lock-solid"></zwe-icon></p>',
    );
    const [shape, line] = icon.shadowRoot!.querySelectorAll('path');
    expect(getComputedStyle(shape).fill).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(line).fill).toBe('none');
  });

  it('can be restyled from outside', async () => {
    const { path } = await mount(
      '<zwe-icon name="x" style="stroke: rgb(1, 2, 3); stroke-width: 1"></zwe-icon>',
    );
    expect(getComputedStyle(path).stroke).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(path).strokeWidth).toBe('1px');
  });
});
