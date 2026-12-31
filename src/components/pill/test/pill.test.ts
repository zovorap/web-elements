import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/pill/pill';
import { contrast } from '@utils/test/contrast';

const TYPES = ['neutral', 'info', 'success', 'warning', 'error'];
const root = document.createElement('main');
const wait = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await wait();
  const pill = root.querySelector('zwe-pill')!;

  return {
    pill,
    box: pill.shadowRoot!.querySelector<HTMLElement>('.pill')!,
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['default', '<zwe-pill>Draft</zwe-pill>'],
    ['icon', '<zwe-pill type="success" icon="check">Paid</zwe-pill>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { pill } = await mount(html);
    expect(pill).toMatchSnapshot();
  });

  it('changes with its properties', async () => {
    const { pill, box } = await mount('<zwe-pill>Draft</zwe-pill>');
    pill.type = 'success';
    pill.icon = 'check';
    await wait();
    expect(pill.getAttribute('type')).toBe('success');
    expect(box.className).toBe('pill --success');
    expect(box.querySelector('zwe-icon')!.name).toBe('check');
    pill.icon = undefined;
    await wait();
    expect(box.querySelector('zwe-icon')).toBeNull();
  });

  it('can not have the focus', async () => {
    const { pill } = await mount('<zwe-pill>Draft</zwe-pill>');
    pill.focus();
    expect(document.activeElement).not.toBe(pill);
  });
});

describe('style', () => {
  it.each(['light', 'dark'].flatMap(theme => TYPES.map(type => [theme, type])))(
    'is easy to read: %s, %s',
    async (theme, type) => {
      const [text, background] =
        theme === 'light' ? ['#333', '#fff'] : ['#f3f3f4', '#1f2023'];

      const { box } = await mount(
        `<div style="color-scheme: ${theme}; --zwe-color-text: ${text}; --zwe-color-background: ${background}">
        <zwe-pill type="${type}" icon="info">Paid</zwe-pill>
      </div>`,
      );

      const { color, backgroundColor } = getComputedStyle(box);
      const icon = box.querySelector('zwe-icon')!;
      expect(contrast(color, backgroundColor)).toBeGreaterThan(4.5);
      expect(getComputedStyle(icon).color).toBe(color);
    },
  );

  it.each(['light', 'dark'])(
    'is easy to read without a theme: %s',
    async scheme => {
      const { box } = await mount(
        `<div style="color-scheme: ${scheme}"><zwe-pill>Draft</zwe-pill></div>`,
      );
      const { color, backgroundColor } = getComputedStyle(box);
      expect(contrast(color, backgroundColor)).toBeGreaterThan(4.5);
    },
  );

  it('has another color for each type', async () => {
    const colors = new Set<string>();

    for (const type of TYPES) {
      const { box } = await mount(`<zwe-pill type="${type}">Paid</zwe-pill>`);
      colors.add(getComputedStyle(box).color);
    }

    expect(colors.size).toBe(TYPES.length);
  });

  it.each(TYPES)('has its own background and color: %s', async type => {
    const { pill, box } = await mount(`<zwe-pill type="${type}">Hi</zwe-pill>`);
    const before = getComputedStyle(box).backgroundColor;
    const set = (name: string, value: string) =>
      pill.style.setProperty(`--zwe-pill-${type}-${name}`, value);
    set('color', 'rgb(4, 5, 6)');
    expect(getComputedStyle(box).color).toBe('rgb(4, 5, 6)');
    expect(getComputedStyle(box).backgroundColor).not.toBe(before);
    set('background', 'rgb(1, 2, 3)');
    expect(getComputedStyle(box).color).toBe('rgb(4, 5, 6)');
    expect(getComputedStyle(box).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  it('is as wide as its text, also in a grid', async () => {
    const { pill, box } = await mount(
      '<div style="display: grid; width: 300px"><zwe-pill>Hi</zwe-pill></div>',
    );
    expect(pill.offsetWidth).toBe(box.offsetWidth);
    expect(pill.offsetWidth).toBeLessThan(60);
  });

  it('cuts off a text that does not fit', async () => {
    const { pill } = await mount(
      '<div style="width: 80px"><zwe-pill>A very long text</zwe-pill></div>',
    );
    const text = pill.shadowRoot!.querySelector('.text')!;
    expect(pill.offsetWidth).toBe(80);
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
  });

  it.each(
    [16, 20, 40].flatMap(size => [
      [size, 'no icon', ''],
      [size, 'an icon', 'icon="check"'],
    ]),
  )(
    'is in the middle of a line of %ipx, with %s',
    async (size, _name, icon) => {
      const { box } = await mount(
        // An empty inline block stands on the baseline.
        `<p style="font: ${size}px Arial">Text<i style="display: inline-block"></i> <zwe-pill ${icon}>Hi</zwe-pill></p>`,
      );
      const baseline = root.querySelector('i')!.getBoundingClientRect().bottom;
      const { top, height } = box.getBoundingClientRect();
      // Capitals of Arial are 0.72em high.
      const middle = baseline - 0.36 * Number(size);
      expect(Math.abs(top + height / 2 - middle)).toBeLessThan(1.5);
    },
  );

  it('has a height without a fraction, so that the text stays in the middle', async () => {
    const { box } = await mount('<h1><zwe-pill>12</zwe-pill></h1>');
    expect(box.getBoundingClientRect().height).toBe(24);
  });

  it('looks the same in a heading, with the font of the theme', async () => {
    const { box } = await mount(
      `<h1 style="--zwe-font-family: Arial; font: italic 700 40px Georgia; letter-spacing: 3px">
        <zwe-pill>12</zwe-pill>
      </h1>`,
    );
    const { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing } =
      getComputedStyle(box);
    expect(fontFamily).toBe('Arial');
    expect(fontSize).toBe('14px');
    expect(fontStyle).toBe('normal');
    expect(fontWeight).toBe('400');
    expect(letterSpacing).toBe('normal');
  });
});
