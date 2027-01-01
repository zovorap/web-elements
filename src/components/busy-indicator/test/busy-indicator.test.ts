import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/busy-indicator/busy-indicator';
import '@components/icon/icon';

const root = document.createElement('main');
const settle = (time = 50) => new Promise(resolve => setTimeout(resolve, time));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const busy = root.querySelector('zwe-busy-indicator')!;
  const find = (selector: string) =>
    busy.shadowRoot!.querySelector<HTMLElement>(selector);

  return { busy, find };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['not busy', '<zwe-busy-indicator></zwe-busy-indicator>'],
    ['spinner', '<zwe-busy-indicator is-busy delay="0"></zwe-busy-indicator>'],
    [
      'dots',
      '<zwe-busy-indicator is-busy delay="0" type="dots"></zwe-busy-indicator>',
    ],
    [
      'page with a label',
      '<zwe-busy-indicator is-busy delay="0" placement="page" label="Saving"></zwe-busy-indicator>',
    ],
    [
      'inline with a label',
      '<zwe-busy-indicator is-busy delay="0" placement="inline" label="Saving"></zwe-busy-indicator>',
    ],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { busy } = await mount(html);
    expect(busy).toMatchSnapshot();
  });
});

describe('timing', () => {
  it('waits before it appears', async () => {
    const { find } = await mount(
      '<zwe-busy-indicator is-busy delay="200"></zwe-busy-indicator>',
    );
    expect(find('.box')).toBeNull();
    await vi.waitFor(() => expect(find('.box')).not.toBeNull());
    expect(find('.status')!.textContent).toBe('Loading');
  });

  it('shows nothing when the wait is short', async () => {
    const { busy, find } = await mount(
      '<zwe-busy-indicator is-busy delay="150"></zwe-busy-indicator>',
    );
    busy.isBusy = false;
    await settle(250);
    expect(find('.box')).toBeNull();
  });

  it('stays for a while once it has appeared', async () => {
    const { busy, find } = await mount(
      '<zwe-busy-indicator is-busy delay="0" min-duration="400"></zwe-busy-indicator>',
    );
    busy.isBusy = false;
    await settle();
    expect(find('.box')).not.toBeNull();
    await vi.waitFor(() => expect(find('.box')).toBeNull());
  });

  it('stays when it gets busy again before it is gone', async () => {
    const { busy, find } = await mount(
      '<zwe-busy-indicator is-busy delay="0" min-duration="200"></zwe-busy-indicator>',
    );
    busy.isBusy = false;
    await settle();
    busy.isBusy = true;
    await settle(300);
    expect(find('.box')).not.toBeNull();
  });

  it('still works after it was moved during the wait', async () => {
    const { busy, find } = await mount(
      '<zwe-busy-indicator is-busy delay="100"></zwe-busy-indicator>',
    );
    busy.remove();
    await settle(150);
    expect(find('.box')).toBeNull();
    root.append(busy);
    await vi.waitFor(() => expect(find('.box')).not.toBeNull());
  });
});

describe('label', () => {
  it('is only for screen readers when it is not set', async () => {
    const { busy, find } = await mount(
      '<zwe-busy-indicator is-busy delay="0"></zwe-busy-indicator>',
    );
    expect(find('.status')!.textContent).toBe('Loading');
    expect(find('[part="label"]')).toBeNull();
    busy.label = 'Saving';
    await settle();
    expect(find('.status')!.textContent).toBe('Saving');
    expect(find('[part="label"]')!.textContent).toBe('Saving');
  });
});

describe('placement', () => {
  const area = (attributes: string) => `
    <div style="position: relative; width: 300px; height: 200px">
      <button>Save</button>
      <zwe-busy-indicator is-busy delay="0" ${attributes}></zwe-busy-indicator>
    </div>`;

  it('covers its parent and blocks the mouse', async () => {
    const { busy, find } = await mount(area(''));
    const button = root.querySelector('button')!.getBoundingClientRect();
    expect(find('.box')!.offsetWidth).toBe(300);
    expect(find('.box')!.offsetHeight).toBe(200);
    expect(document.elementFromPoint(button.left + 2, button.top + 2)).toBe(
      busy,
    );
  });

  it('covers the page', async () => {
    const { find } = await mount(area('placement="page"'));
    const { width, height } = find('.box')!.getBoundingClientRect();
    expect(width).toBe(document.documentElement.clientWidth);
    expect(height).toBe(innerHeight);
  });

  it('follows the text around it when inline', async () => {
    const { find } = await mount(
      '<p style="color: rgb(1, 2, 3); font-size: 40px"><zwe-busy-indicator is-busy delay="0" placement="inline"></zwe-busy-indicator></p>',
    );
    expect(getComputedStyle(find('.animation')!).color).toBe('rgb(1, 2, 3)');
    expect(find('.box')!.offsetWidth).toBe(40);
  });

  it('takes no space while it is not busy', async () => {
    await mount(
      '<p style="display: inline-flex; gap: 20px"><b>Text</b><zwe-busy-indicator placement="inline"></zwe-busy-indicator></p>',
    );
    expect(root.querySelector('p')!.offsetWidth).toBe(
      root.querySelector('b')!.offsetWidth,
    );
  });

  it('can be hidden', async () => {
    const { find } = await mount(area('hidden'));
    expect(find('.box')!.checkVisibility()).toBe(false);
  });
});

describe('alignment', () => {
  // The browser rounds each box to pixels of the screen, so only the same box gives the same center.
  it.each(['spinner', 'dots'])(
    'gives all moving parts the same box: %s',
    async type => {
      const { find } = await mount(
        `<zwe-busy-indicator is-busy delay="0" type="${type}"></zwe-busy-indicator>`,
      );
      const boxes = [...find('.animation')!.children].map(part => {
        const { offsetLeft, offsetTop, offsetWidth, offsetHeight } =
          part as HTMLElement;

        return [offsetLeft, offsetTop, offsetWidth, offsetHeight];
      });

      expect(boxes.length).toBeGreaterThan(1);
      expect(new Set(boxes.map(String)).size).toBe(1);
    },
  );

  it.each(['spinner', 'dots'])(
    'is as high in a line of text as an icon: %s',
    async type => {
      const { find } = await mount(
        `<p><zwe-icon name="check"></zwe-icon> Text <zwe-busy-indicator is-busy delay="0" placement="inline" type="${type}"></zwe-busy-indicator></p>`,
      );
      const icon = root.querySelector('zwe-icon')!.getBoundingClientRect();
      const animation = find('.animation')!.getBoundingClientRect();

      expect(animation.top).toBeCloseTo(icon.top, 1);
      expect(animation.height).toBeCloseTo(icon.height, 1);
    },
  );

  it.each([
    ['ltr', 1],
    ['rtl', -1],
  ])('spaces the dots evenly in reading order: %s', async (dir, sign) => {
    const { find } = await mount(
      `<div dir="${dir}"><zwe-busy-indicator is-busy delay="0" type="dots" style="--zwe-busy-indicator-size: 100px"></zwe-busy-indicator></div>`,
    );
    const centers = [...find('.animation')!.children].map(dot => {
      const { left, width } = dot.getBoundingClientRect();

      return left + width / 2;
    });

    expect(centers[1] - centers[0]).toBeCloseTo(37 * sign, 1);
    expect(centers[2] - centers[1]).toBeCloseTo(37 * sign, 1);
  });
});

describe('style', () => {
  it('uses the accent color of the theme', async () => {
    const { find } = await mount(
      '<div style="--zwe-color-accent: rgb(1, 2, 3)"><zwe-busy-indicator is-busy delay="0"></zwe-busy-indicator></div>',
    );
    expect(getComputedStyle(find('.animation')!).color).toBe('rgb(1, 2, 3)');
  });

  it.each([
    ['', '0.8s', '0.6s'],
    ['--zwe-busy-indicator-duration: 4s', '4s', '3s'],
  ])('turns the inner circle faster: %s', async (style, outer, inner) => {
    const { find } = await mount(
      `<zwe-busy-indicator is-busy delay="0" style="${style}"></zwe-busy-indicator>`,
    );
    const [first, second] = find('.animation')!.children;
    expect(getComputedStyle(first).animationDuration).toBe(outer);
    expect(getComputedStyle(second).animationDuration).toBe(inner);
  });

  it.each(['spinner', 'dots'])('can be restyled: %s', async type => {
    const { find } = await mount(
      `<zwe-busy-indicator is-busy delay="0" type="${type}" style="--zwe-busy-indicator-color: rgb(1, 2, 3); --zwe-busy-indicator-size: 30px; --zwe-busy-indicator-background: rgb(4, 5, 6); --zwe-busy-indicator-duration: 3s"></zwe-busy-indicator>`,
    );
    const animation = find('.animation')!;
    expect(getComputedStyle(animation).color).toBe('rgb(1, 2, 3)');
    expect(animation.offsetWidth).toBe(30);
    expect(
      getComputedStyle(animation.firstElementChild!).animationDuration,
    ).toBe('3s');
    expect(getComputedStyle(find('.box')!).backgroundColor).toBe(
      'rgb(4, 5, 6)',
    );
  });
});
