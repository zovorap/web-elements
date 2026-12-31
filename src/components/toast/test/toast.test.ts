import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/toast/toast';
import type { ToastOptions } from '@models/toast.model';

const root = document.createElement('main');
const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));

async function mount(attributes = '') {
  root.innerHTML = `
    <button id="origin" style="margin-top: 400px">Origin</button>
    <zwe-toast ${attributes} style="--zwe-duration: 0s"></zwe-toast>`;
  await wait();
  const toast = root.querySelector('zwe-toast')!;
  const log = vi.fn();
  toast.addEventListener('zweClose', e => log((e as CustomEvent).detail));

  const all = (selector: string) => [
    ...toast.shadowRoot!.querySelectorAll<HTMLElement>(selector),
  ];

  return {
    toast,
    log,
    all,
    titles: () => all('.title').map(title => title.textContent),
    show: async (options: Partial<ToastOptions> = {}) => {
      const id = await toast.show({ title: 'Saved', ...options });
      await wait();

      return id;
    },
    // The time that the bar still shows, from 1 to 0.
    left: () => all('.progress')[0].offsetWidth / all('.toast')[0].clientWidth,
  };
}

beforeEach(async () => {
  document.body.append(root);
  // The pointer stays where the last test left it.
  await userEvent.unhover(document.body);
});

afterEach(() => root.remove());

describe('markup', () => {
  it('matches the snapshot: empty', async () => {
    const { toast } = await mount();
    expect(toast).toMatchSnapshot();
  });

  it.each(['info', 'success', 'warning', 'error'] as const)(
    'matches the snapshot: %s',
    async type => {
      const { toast, all, show } = await mount();
      await show({ type, content: 'All changes are saved.' });
      all('.toast')[0].id = 'id';
      all('slot')[0].setAttribute('name', 'id');
      toast.querySelector('.zwe-html')!.slot = 'id';
      expect(toast).toMatchSnapshot();
    },
  );

  it('matches the snapshot: actions', async () => {
    const { toast, all, show } = await mount(
      'label="Messages" close-label="Hide"',
    );
    await show({ actions: [{ label: 'Undo', action: () => {} }] });
    all('.toast')[0].id = 'id';
    expect(toast).toMatchSnapshot();
  });

  it('matches the snapshot: html', async () => {
    const { toast, all, show } = await mount();
    await show({ content: '<a href="/a">Open <b>it</b></a>' });
    all('.toast')[0].id = 'id';
    all('slot')[0].setAttribute('name', 'id');
    toast.querySelector('.zwe-html')!.slot = 'id';
    expect(toast).toMatchSnapshot();
  });

  it('leaves out HTML that is not safe', async () => {
    const { toast, show } = await mount();
    await show({
      content:
        '<a href="javascript:attack()" onclick="attack()">Hi</a><img src="x" onerror="attack()">',
    });
    expect(toast.querySelector('.zwe-html')!.innerHTML).toBe('<a>Hi</a>');
  });

  it('removes the HTML of a message that closes, and only that', async () => {
    const { toast, show } = await mount();
    const id = await show({ content: 'One' });
    await show({ content: 'Two' });
    expect(toast.textContent).toBe('OneTwo');
    await toast.close(id);
    await wait();
    expect(toast.textContent).toBe('Two');
  });

  it('keeps the focus on a link when another message comes', async () => {
    const { toast, all, show } = await mount();
    await show({ content: '<a href="#a">Open</a>' });
    const link = toast.querySelector('a')!;
    link.focus();
    await show();
    expect(all('.toast')).toHaveLength(2);
    expect(document.activeElement).toBe(link);
  });

  it('shows HTML in the title as plain text', async () => {
    const { toast, all, show } = await mount();
    await show({ title: '<b>Hi</b>', content: '&lt;b>' });
    expect(all('.title')[0].textContent).toBe('<b>Hi</b>');
    expect(toast.querySelector('.zwe-html')!.textContent).toBe('<b>');
  });
});

describe('several messages', () => {
  it('keeps a message where it is when the position changes', async () => {
    const { toast, all, show } = await mount('position="top-left"');
    await show({ title: 'One' });
    const [box] = all('.toast');
    toast.position = 'bottom-right';
    await wait();
    await show({ title: 'Two' });
    expect(all('.--top.--left .toast')).toEqual([box]);
    expect(all('.--bottom.--right .title')[0].textContent).toBe('Two');
  });

  it('waits for the pointer at every position', async () => {
    const { all, titles, show } = await mount();
    await show({ title: 'One', duration: 0, position: 'top-left' });
    await show({ title: 'Two', duration: 300, position: 'bottom-right' });
    await userEvent.hover(page.elementLocator(all('.title')[0]));
    await wait(500);
    expect(titles()).toEqual(['One', 'Two']);
  });

  it('stacks them and closes the right one', async () => {
    const { toast, titles, show } = await mount();
    await show({ title: 'One' });
    const id = await show({ title: 'Two' });
    await show({ title: 'Three' });
    expect(titles()).toEqual(['One', 'Two', 'Three']);
    await toast.close(id);
    await wait();
    expect(titles()).toEqual(['One', 'Three']);
    await toast.close();
    await wait();
    expect(titles()).toEqual([]);
  });

  it('closes a message right after it was added', async () => {
    const { toast, log, titles } = await mount();
    const id = await toast.show({ title: 'Quick', content: 'Hi' });
    await toast.close(id);
    await wait();
    expect(titles()).toEqual([]);
    expect(toast.childElementCount).toBe(0);
    expect(log.mock.calls).toEqual([[{ id, reason: 'code' }]]);
  });

  it('tells why each one closed, once', async () => {
    const { toast, log, show } = await mount();
    const id = await show();
    await Promise.all([toast.close(id), toast.close(id)]);
    expect(log.mock.calls).toEqual([[{ id, reason: 'code' }]]);
  });
});

describe('several elements', () => {
  const rects = () =>
    [...root.querySelectorAll('zwe-toast')]
      .flatMap(each => [...each.shadowRoot!.querySelectorAll('.toast')])
      .map(box => box.getBoundingClientRect());

  /** Fails if a message covers another one or is outside the screen. */
  function expectNoOverlap(count: number) {
    const boxes = rects();
    expect(boxes).toHaveLength(count);

    for (const [i, a] of boxes.entries()) {
      expect(a.top).toBeGreaterThanOrEqual(0);
      expect(a.bottom).toBeLessThanOrEqual(innerHeight);

      for (const b of boxes.slice(i + 1)) {
        const isApart =
          a.bottom <= b.top ||
          b.bottom <= a.top ||
          a.right <= b.left ||
          b.right <= a.left;
        expect(isApart).toBe(true);
      }
    }
  }

  async function mountTwo() {
    root.innerHTML = '<zwe-toast></zwe-toast><zwe-toast></zwe-toast>';
    await wait();
    const toasts = [...root.querySelectorAll('zwe-toast')];

    for (const toast of toasts) {
      toast.style.setProperty('--zwe-duration', '0s');
    }

    return toasts;
  }

  it.each(['top-right', 'bottom-center'] as const)(
    'puts their messages in one stack: %s',
    async position => {
      const [one, two] = await mountTwo();
      const id = await two.show({ title: 'First', duration: 0, position });
      await wait();
      const [first] = rects();
      await one.show({ title: 'Second', duration: 0, position });
      await two.show({ title: 'Third', duration: 0, position });
      await wait();
      expectNoOverlap(3);
      await two.close(id);
      await wait();
      expectNoOverlap(2);
      await two.close();
      await wait();
      expect(rects()[0].top).toBeCloseTo(first.top, 0);
    },
  );

  it('makes room when a message grows, and when an element goes away', async () => {
    const [one, two] = await mountTwo();
    await one.show({ title: 'One', duration: 0 });
    await two.show({ title: 'Two', duration: 0 });
    await wait();
    const [first] = rects();
    one.style.setProperty('--zwe-toast-width', '60px');
    await wait(100);
    expect(rects()[0].height).toBeGreaterThan(first.height);
    expectNoOverlap(2);
    one.remove();
    await wait();
    expect(rects()[0].top).toBeCloseTo(first.top, 0);
  });

  it('shares the screen when there are too many messages', async () => {
    const toasts = await mountTwo();

    for (let i = 0; i < 20; i++) {
      for (const toast of toasts) {
        await toast.show({ title: 'Hi', duration: 0 });
      }
    }

    await wait(100);
    const [one, two] = toasts.map(toast =>
      toast.shadowRoot!.querySelector('.list')!.getBoundingClientRect(),
    );
    expect(one.height).toBeGreaterThan(100);
    expect(two.height).toBeCloseTo(one.height, 0);
    expect(two.bottom).toBeLessThanOrEqual(innerHeight);
    // They only share the space between them.
    expect(one.bottom - two.top).toBeLessThanOrEqual(16);
  });

  it('keeps corners apart on a narrow screen', async () => {
    const [one, two] = await mountTwo();
    one.style.setProperty('--zwe-toast-width', '100%');
    await one.show({ title: 'Left', duration: 0, position: 'top-left' });
    await one.show({ title: 'Right', duration: 0, position: 'top-right' });
    await two.show({ title: 'Center', duration: 0, position: 'top-center' });
    await wait();
    expectNoOverlap(3);
  });

  it('leaves messages at the edge when nothing is in their way', async () => {
    const [one, two] = await mountTwo();
    one.style.setProperty('--zwe-toast-width', '80px');
    two.style.setProperty('--zwe-toast-width', '80px');
    await one.show({ title: 'Left', duration: 0, position: 'top-left' });
    await two.show({ title: 'Right', duration: 0, position: 'top-right' });
    await wait();
    expect(rects().map(({ top }) => top)).toEqual([16, 16]);
  });

  it('waits for the pointer on any of them', async () => {
    const [one, two] = await mountTwo();
    await one.show({ title: 'One', duration: 0 });
    // In another corner, so that it doesn't move under the pointer.
    await two.show({ title: 'Two', duration: 400, position: 'bottom-left' });
    await wait();
    const title = one.shadowRoot!.querySelector<HTMLElement>('.title')!;
    await userEvent.hover(page.elementLocator(title));
    await wait(600);
    expectNoOverlap(2);
    // Without the element under the pointer, the time goes on.
    one.remove();
    await wait(600);
    expect(rects()).toEqual([]);
  });
});

describe('actions', () => {
  it('runs the function and closes', async () => {
    const { log, all, titles, show } = await mount();
    const undo = vi.fn();
    const id = await show({ actions: [{ label: 'Undo', action: undo }] });
    all('.actions button')[0].click();
    all('.actions button')[0]?.click();
    await wait();
    expect(undo).toHaveBeenCalledTimes(1);
    expect(titles()).toEqual([]);
    expect(log).toHaveBeenCalledWith({ id, reason: 'action' });
  });

  it('stays open with shouldKeepOpen', async () => {
    const { all, titles, show } = await mount();
    const copy = vi.fn();
    await show({
      actions: [{ label: 'Copy', action: copy, shouldKeepOpen: true }],
    });
    all('.actions button')[0].click();
    all('.actions button')[0].click();
    await wait();
    expect(copy).toHaveBeenCalledTimes(2);
    expect(titles()).toEqual(['Saved']);
  });
});

describe('countdown', () => {
  const times = async (options: Partial<ToastOptions>) => {
    const { all, show } = await mount();
    await show(options);

    return all('.progress').map(
      bar => bar.getAnimations()[0].effect!.getTiming().duration,
    );
  };

  it.each<[string, Partial<ToastOptions>, number[]]>([
    ['5 seconds', {}, [5000]],
    [
      'no end with actions',
      { actions: [{ label: 'Undo', action: () => {} }] },
      [],
    ],
    [
      'its own time with actions',
      { duration: 700, actions: [{ label: 'Undo', action: () => {} }] },
      [700],
    ],
    ['no end for errors', { type: 'error' }, []],
    ['its own time', { type: 'error', duration: 700 }, [700]],
    ['no end with 0', { duration: 0 }, []],
  ])('has %s', async (_name, options, expected) => {
    expect(await times(options)).toEqual(expected);
  });

  it('closes when the bar is empty', async () => {
    const { log, titles, left, show } = await mount();
    const id = await show({ duration: 400 });
    expect(left()).toBeLessThan(1);
    expect(left()).toBeGreaterThan(0);
    await vi.waitFor(() => expect(titles()).toEqual([]));
    expect(log).toHaveBeenCalledWith({ id, reason: 'timeout' });
  });

  it('closes on time when a page hides the bar', async () => {
    const { toast, titles, show } = await mount('class="bare"');
    const style = document.createElement('style');
    style.textContent = '.bare::part(progress) { display: none; }';
    toast.before(style);
    await show({ duration: 100 });
    await vi.waitFor(() => expect(titles()).toEqual([]));
  });

  it('waits for the pointer', async () => {
    const { all, titles, left, show } = await mount();
    await show({ duration: 600 });
    await userEvent.hover(page.elementLocator(all('.title')[0]));
    const before = left();
    await wait(800);
    expect(left()).toBe(before);
    await userEvent.hover(root.querySelector('#origin')!);
    await vi.waitFor(() => expect(titles()).toEqual([]));
  });

  it('goes on for the others after a click on the close button', async () => {
    const { all, titles, show } = await mount();
    await show({ title: 'One', duration: 0 });
    await show({ title: 'Two', duration: 600 });
    await userEvent.click(page.elementLocator(all('.close')[0]));
    await userEvent.hover(root.querySelector('#origin')!);
    await vi.waitFor(() => expect(titles()).toEqual([]), { timeout: 2000 });
  });
});

describe('keyboard', () => {
  it('waits for the focus, and gives it back after Escape', async () => {
    const { toast, titles, show } = await mount();
    const origin = root.querySelector<HTMLElement>('#origin')!;
    origin.focus();
    await show({ title: 'One', duration: 500 });
    await show({ title: 'Two', duration: 500 });
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(toast);
    await wait(700);
    expect(titles()).toEqual(['One', 'Two']);
    await userEvent.keyboard('{Escape}');
    await wait();
    expect(titles()).toEqual(['Two']);
    expect(document.activeElement).toBe(toast);
    await userEvent.keyboard('{Escape}');
    await wait();
    expect(titles()).toEqual([]);
    expect(document.activeElement).toBe(origin);
  });

  it('does the same from a link in HTML', async () => {
    const { toast, titles, show } = await mount();
    const origin = root.querySelector<HTMLElement>('#origin')!;
    origin.focus();
    await show({
      title: 'One',
      content: '<a class="toast" href="#a">Open</a>',
      duration: 500,
    });
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(toast.querySelector('a'));
    await wait(700);
    // To the close button and back.
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(toast);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(document.activeElement).toBe(toast.querySelector('a'));
    expect(titles()).toEqual(['One']);
    await userEvent.keyboard('{Escape}');
    await wait();
    expect(titles()).toEqual([]);
    expect(document.activeElement).toBe(origin);
  });
});

describe('style', () => {
  it('uses classes of the page in HTML, before its own style', async () => {
    const { toast, show } = await mount();
    const style = document.createElement('style');
    style.textContent =
      'h1 { font-size: 90px; } .big { font-size: 40px; color: rgb(1, 2, 3); }';
    toast.before(style);
    await show({
      content:
        '<h1>One</h1><h1 class="big">Two</h1><h1 class="big" style="font-size: 50px">Three</h1>',
    });
    const [plain, big, inline] = [...toast.querySelectorAll('h1')].map(
      heading => getComputedStyle(heading),
    );
    // A heading in a message is small, whatever the page does with its own headings.
    expect(Number.parseFloat(plain.fontSize)).toBeLessThan(25);
    expect(big.fontSize).toBe('40px');
    expect(big.color).toBe('rgb(1, 2, 3)');
    expect(inline.fontSize).toBe('50px');
  });

  it('keeps HTML inside the message, whatever its classes do', async () => {
    const { toast, all, show } = await mount();
    const style = document.createElement('style');
    style.textContent =
      '.cover { position: fixed; inset: -999px; z-index: 9999; }';
    toast.before(style);
    await show({ content: 'Hi <a class="cover" href="#a">you</a>' });
    const link = toast.querySelector('a')!;
    const box = all('.text')[0].getBoundingClientRect();
    expect(document.elementFromPoint(box.x + 2, box.y + 2)).toBe(link);
    expect(document.elementFromPoint(2, 2)).not.toBe(link);
    expect(toast.shadowRoot!.elementFromPoint(box.x + 2, box.y - 8)).toBe(
      all('.title')[0],
    );
  });

  it.each([
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ])('is at the %s', async position => {
    const [edge, side] = position.split('-') as [
      'top' | 'bottom',
      'left' | 'center' | 'right',
    ];

    for (const dir of ['ltr', 'rtl']) {
      const { toast, all, show } = await mount(
        `position="${position}" dir="${dir}"`,
      );
      toast.style.setProperty('--zwe-toast-width', '100px');
      await show();
      const box = all('.toast')[0].getBoundingClientRect();
      const space = {
        top: box.top,
        bottom: innerHeight - box.bottom,
        left: box.left,
        right: innerWidth - box.right,
      };
      expect(space[edge]).toBeCloseTo(16, 0);

      if (side === 'center') {
        expect(space.left).toBeCloseTo(space.right, 0);
      } else {
        expect(space[side]).toBeCloseTo(16, 0);
      }
    }
  });

  it.each(['top-right', 'bottom-right'])(
    'scrolls to the newest when they do not fit: %s',
    async position => {
      const { all, show } = await mount(`position="${position}"`);

      for (let i = 0; i < 20; i++) {
        await show({ type: 'error' });
      }

      const { top, bottom } = all('.toast')[19].getBoundingClientRect();
      expect(top).toBeGreaterThanOrEqual(0);
      expect(bottom).toBeLessThanOrEqual(innerHeight);
    },
  );

  it('lets clicks through next to the messages', async () => {
    const { toast, show } = await mount();
    await show();
    expect(document.elementFromPoint(2, 2)).not.toBe(toast);
  });

  it('has its own background and color for each type', async () => {
    const { toast, all, show } = await mount();
    const types = ['info', 'success', 'warning', 'error'] as const;
    const style = types.map(
      (type, i) =>
        `--zwe-toast-${type}-background: rgb(${i}, 0, 0); --zwe-toast-${type}-color: rgb(0, ${i}, 9)`,
    );
    toast.style.cssText += style.join(';');

    for (const [i, type] of types.entries()) {
      await show({ type });
      const { backgroundColor, color } = getComputedStyle(all('.toast')[i]);
      expect(backgroundColor).toBe(`rgb(${i}, 0, 0)`);
      expect(color).toBe(`rgb(0, ${i}, 9)`);
    }
  });

  it('uses its own colors', async () => {
    const { toast, all, show } = await mount();
    toast.style.setProperty('--zwe-toast-info-color', 'rgb(1, 2, 3)');
    await show({
      duration: 5000,
      actions: [{ label: 'Undo', action: () => {} }],
    });
    const color = (selector: string) => getComputedStyle(all(selector)[0]);
    expect(color('.progress').backgroundColor).toBe('rgb(1, 2, 3)');
    expect(color('.actions button').color).toBe('rgb(1, 2, 3)');
  });
});
