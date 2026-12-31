import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/dialog/dialog';
import '@components/icon/icon';
import '@components/input/input';
import '@components/select/select';
import '@components/toast/toast';
import { toastService } from '@services/toast.service';

const root = document.createElement('main');
const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));
const LONG = '<p>Text</p>'.repeat(200);

async function mount(content = 'Hello', attributes = '') {
  root.innerHTML = `
    <button id="origin">Open</button>
    <zwe-dialog heading="Title" ${attributes}>${content}</zwe-dialog>`;
  await wait();
  const dialog = root.querySelector('zwe-dialog')!;
  const origin = root.querySelector<HTMLElement>('#origin')!;
  const log = vi.fn();

  for (const name of ['zweBeforeClose', 'zweClose']) {
    dialog.addEventListener(name, event =>
      log(name, (event as CustomEvent).detail.reason),
    );
  }

  const find = (selector: string) =>
    dialog.shadowRoot!.querySelector<HTMLElement>(selector)!;

  return {
    dialog,
    origin,
    log,
    find,
    isShown: () => find('dialog').matches(':modal'),
    open: async () => {
      origin.focus();
      dialog.isOpen = true;
      await wait();
    },
  };
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await wait();
}

/** Presses and releases the mouse in the corner of the screen, outside the box. */
const clickOutside = () =>
  userEvent.click(document.documentElement, { position: { x: 3, y: 3 } });

beforeEach(() => {
  root.style.setProperty('--zwe-duration', '0s');
  document.body.append(root);
});

afterEach(async () => {
  root.replaceChildren();
  root.remove();
  await wait();
});

describe('markup', () => {
  it.each([
    ['closed', 'Hello', ''],
    ['open', 'Hello', 'is-open'],
    [
      'actions',
      'Hello<button slot="actions">Save</button>',
      'is-open close-label="Hide"',
    ],
    ['only closed by code', 'Hello', 'is-open closed-by="none"'],
  ])('matches the snapshot: %s', async (_name, content, attributes) => {
    const { dialog } = await mount(content, attributes);
    expect(dialog).toMatchSnapshot();
  });

  it('shows the actions that come later', async () => {
    const { dialog, find, open } = await mount();
    await open();
    expect(find('.actions').offsetHeight).toBe(0);
    dialog.insertAdjacentHTML('beforeend', '<button slot="actions">A</button>');
    await wait();
    expect(find('.actions').offsetHeight).toBeGreaterThan(0);
  });
});

describe('closing', () => {
  it('closes with the close button', async () => {
    const { dialog, log, find, isShown, open } = await mount();
    await open();
    expect(isShown()).toBe(true);
    await userEvent.click(page.elementLocator(find('.close')));
    expect(isShown()).toBe(false);
    expect(dialog.isOpen).toBe(false);
    expect(log.mock.calls).toEqual([
      ['zweBeforeClose', 'button'],
      ['zweClose', 'button'],
    ]);
  });

  it('tells about a change from code, which nothing can stop', async () => {
    const { dialog, log, isShown, open } = await mount();
    dialog.addEventListener('zweBeforeClose', e => e.preventDefault());
    await open();
    dialog.isOpen = false;
    await wait();
    expect(isShown()).toBe(false);
    expect(log.mock.calls).toEqual([['zweClose', 'code']]);
  });

  it('stays open as often as the app wants', async () => {
    const { dialog, log, isShown, open } = await mount();
    dialog.addEventListener('zweBeforeClose', e => e.preventDefault());
    await open();
    // Without anything in between, Chrome would close its own dialog the second time.
    await press('{Escape}{Escape}{Escape}');
    expect(isShown()).toBe(true);
    expect(log.mock.calls).toEqual(
      Array.from({ length: 3 }, () => ['zweBeforeClose', 'escape']),
    );
  });

  it.each([
    ['any', false, false],
    ['button', false, true],
    ['none', true, true],
  ] as const)(
    'follows closed-by: %s',
    async (closedBy, afterEscape, afterClick) => {
      const { isShown, find, open } = await mount(
        'Hello',
        `closed-by="${closedBy}"`,
      );
      await open();
      await press('{Escape}{Escape}');
      expect(isShown()).toBe(afterEscape);
      await open();
      await clickOutside();
      await wait();
      expect(isShown()).toBe(afterClick);
      expect(!!find('.close')).toBe(closedBy !== 'none');
    },
  );

  it('stays open when people select text and let go outside', async () => {
    const { find, isShown, open } = await mount('Hello', 'closed-by="any"');
    await open();
    const init = { bubbles: true, composed: true };
    find('.content').dispatchEvent(new PointerEvent('pointerdown', init));
    find('dialog').dispatchEvent(new MouseEvent('click', init));
    expect(isShown()).toBe(true);
  });

  it('ignores the cancel event of a file input', async () => {
    const { isShown, dialog, open } = await mount('<input type="file">');
    await open();
    dialog
      .querySelector('input')!
      .dispatchEvent(new Event('cancel', { bubbles: true }));
    expect(isShown()).toBe(true);
  });

  it('survives a move, and closes when it is removed', async () => {
    const { dialog, origin, log, isShown, open } = await mount();
    await open();
    root.prepend(dialog);
    await wait();
    expect(isShown()).toBe(true);
    expect(log).not.toHaveBeenCalled();
    dialog.remove();
    await wait();
    expect(log.mock.calls).toEqual([['zweClose', 'code']]);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(origin);
  });
});

describe('focus', () => {
  it('starts at the content, stays inside and goes back', async () => {
    const { dialog, origin, find, open } = await mount(
      '<button id="one">One</button>',
    );
    await open();
    expect(dialog.shadowRoot!.activeElement).toBe(find('.content'));
    await press('{Tab}');
    expect(document.activeElement!.id).toBe('one');

    for (let i = 0; i < 4; i++) {
      await press('{Tab}');
      expect(document.activeElement).not.toBe(origin);
    }

    dialog.isOpen = false;
    await wait();
    expect(document.activeElement).toBe(origin);
  });

  it('starts at the element with autofocus', async () => {
    const { dialog, open } = await mount(
      '<zwe-input label="A"></zwe-input><zwe-input label="B" autofocus></zwe-input>',
    );
    await open();
    expect(document.activeElement).toBe(
      dialog.querySelectorAll('zwe-input')[1],
    );
  });
});

describe('forms', () => {
  const FORM = `
    <form id="f" method="dialog"><zwe-input name="a" label="A" is-required></zwe-input></form>
    <button slot="actions" form="f">Save</button>`;

  it('closes with method="dialog", once the form is right', async () => {
    const { dialog, log, isShown, open } = await mount(FORM);
    await open();
    await userEvent.click(dialog.querySelector('button')!);
    await wait();
    expect(isShown()).toBe(true);
    dialog.querySelector('zwe-input')!.value = 'x';
    await wait();
    await userEvent.click(dialog.querySelector('button')!);
    await wait();
    expect(isShown()).toBe(false);
    expect(log.mock.calls).toEqual([['zweClose', 'submit']]);
  });

  it('stays open when the app stops the form, also late', async () => {
    const { dialog, isShown, open } = await mount(FORM);
    await open();
    dialog.querySelector('zwe-input')!.value = 'x';
    root.addEventListener('submit', event => event.preventDefault(), {
      once: true,
    });
    await userEvent.click(dialog.querySelector('button')!);
    await wait();
    expect(isShown()).toBe(true);
  });
});

describe('layout', () => {
  it('scrolls long content between the heading and the buttons', async () => {
    const { dialog, find, open } = await mount(
      `${LONG}<button slot="actions">Save</button>`,
    );
    await open();
    const { top } = find('.header').getBoundingClientRect();
    const { bottom } = dialog.querySelector('button')!.getBoundingClientRect();
    expect(top).toBeGreaterThanOrEqual(0);
    expect(bottom).toBeLessThanOrEqual(innerHeight);
    expect(find('.content').tabIndex).toBe(0);
    await press('{End}');
    await vi.waitFor(() =>
      expect(find('.content').scrollTop).toBeGreaterThan(0),
    );
  });

  it('never gets wider than the screen', async () => {
    const { find, open } = await mount(
      `${'x'.repeat(500)}<div style="width: 3000px">Wide</div>`,
      'style="--zwe-dialog-width: 5000px"',
    );
    await open();
    const { left, right } = find('.box').getBoundingClientRect();
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(document.documentElement.clientWidth);
    expect(getComputedStyle(find('.content')).overflowX).toBe('hidden');
  });

  it('keeps the page still, and lets it go again', async () => {
    const { dialog, origin, open } = await mount();
    const filler = document.createElement('div');
    filler.style.height = '5000px';
    root.append(filler);
    scrollTo(0, 200);
    const before = origin.getBoundingClientRect().toJSON();
    dialog.isOpen = true;
    await wait();
    expect(origin.getBoundingClientRect().toJSON()).toEqual(before);
    expect(getComputedStyle(document.documentElement).overflowY).toBe('hidden');
    dialog.isOpen = false;
    await wait();
    expect(origin.getBoundingClientRect().toJSON()).toEqual(before);
    expect(document.documentElement.getAttribute('style') || '').toBe('');
    await open();
    scrollTo(0, 0);
  });
});

describe('dragging', () => {
  async function drag(
    header: HTMLElement,
    x: number,
    y: number,
    type = 'mouse',
  ) {
    const fire = (name: string, clientX: number, clientY: number) =>
      header.dispatchEvent(
        new PointerEvent(name, { pointerType: type, clientX, clientY }),
      );

    // Only a real pointer can be captured.
    header.setPointerCapture = () => {};
    fire('pointerdown', 100, 100);
    fire('pointermove', 100 + x, 100 + y);
    fire('lostpointercapture', 100 + x, 100 + y);
    // Does nothing anymore.
    fire('pointermove', 0, 0);
    await wait();
  }

  const mountSmall = async () => {
    const mounted = await mount('Hello', 'style="--zwe-dialog-width: 200px"');
    await mounted.open();
    await wait(250);

    return {
      ...mounted,
      header: mounted.find('.header'),
      rect: () => mounted.find('.box').getBoundingClientRect(),
    };
  };

  it('moves the dialog, also a second time, and starts in the middle again', async () => {
    const { dialog, header, rect, open } = await mountSmall();
    const { x, y } = rect();
    await drag(header, 20, 30);
    await drag(header, 10, -5);
    expect([rect().x, rect().y]).toEqual([x + 30, y + 25]);
    dialog.isOpen = false;
    await wait();
    await open();
    await wait(250);
    expect([rect().x, rect().y]).toEqual([x, y]);
  });

  it.each([
    ['in the middle', 0],
    ['dragged', 30],
  ])('fades out where it is: %s', async (_name, distance) => {
    const { dialog, find, header, rect } = await mountSmall();
    await drag(header, distance, distance);
    const before = rect();
    dialog.style.setProperty('--zwe-duration', '5s');
    dialog.isOpen = false;
    await wait();
    // As if the page got its scrollbar back. The browser of the tests has none that takes room.
    const { innerWidth, innerHeight } = window;
    await page.viewport(innerWidth - 20, innerHeight);
    await wait();
    const after = rect();
    await page.viewport(innerWidth, innerHeight);
    expect(find('dialog').matches('[open]')).toBe(false);
    expect(getComputedStyle(find('dialog')).display).toBe('grid');
    expect(after.toJSON()).toEqual(before.toJSON());
  });

  it('never leaves the screen, also when it grows', async () => {
    const { dialog, header, rect } = await mountSmall();
    await drag(header, 9999, 9999);
    expect(rect().right).toBeCloseTo(document.documentElement.clientWidth, 0);
    expect(rect().bottom).toBeCloseTo(innerHeight, 0);
    dialog.style.setProperty('--zwe-dialog-width', '300px');
    dialog.append('More text. '.repeat(20));
    await wait(100);
    expect(rect().width).toBe(300);
    expect(rect().right).toBeLessThanOrEqual(innerWidth + 1);
    expect(rect().bottom).toBeLessThanOrEqual(innerHeight + 1);
    await drag(header, -9999, -9999);
    expect(rect().left).toBeCloseTo(0, 0);
    expect(rect().top).toBeCloseTo(0, 0);
  });

  it('ignores touches', async () => {
    const { header, rect } = await mountSmall();
    const { x } = rect();
    await drag(header, 20, 0, 'touch');
    expect(rect().x).toBe(x);
  });
});

describe('on top of it', () => {
  const NESTED =
    '<zwe-dialog id="inner" heading="Sure?" style="--zwe-duration: 0s">Inner</zwe-dialog>';

  it('closes one dialog at a time', async () => {
    const { dialog, log, isShown, open } = await mount(NESTED);
    const inner = dialog.querySelector('zwe-dialog')!;
    await open();
    inner.isOpen = true;
    await wait();
    await press('{Escape}');
    expect(inner.isOpen).toBe(false);
    expect(isShown()).toBe(true);
    expect(log).not.toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe('hidden');
    await press('{Escape}');
    expect(isShown()).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('shows the menu of a select, which keeps Escape and follows scrolling', async () => {
    const { dialog, find, isShown, open } = await mount(
      `<zwe-select label="A"><option value="1">One</option></zwe-select>${LONG}`,
    );
    await open();
    const select = dialog.querySelector('zwe-select')!;
    select.focus();
    await press('{ArrowDown}');
    const option = select.shadowRoot!.querySelector('.option')!;
    const { x, y } = option.getBoundingClientRect();
    expect(select.shadowRoot!.elementFromPoint(x + 5, y + 5)).toBe(option);
    find('.content').scrollTop = 20;
    await wait();
    expect(option.getBoundingClientRect().y).toBeCloseTo(y - 20, 0);
    await press('{Escape}');
    expect(isShown()).toBe(true);
    await press('{Escape}');
    expect(isShown()).toBe(false);
  });

  it('takes the toasts along, and gives them back', async () => {
    await toastService.show({ title: 'Before', content: '<b>Hi</b>' });
    const toast = document.querySelector('zwe-toast')!;
    const { dialog, isShown, open } = await mount(NESTED);
    await open();
    await toastService.show({ title: 'After' });
    await wait(300);
    expect(toast.parentElement).toBe(dialog);
    const buttons = [
      ...toast.shadowRoot!.querySelectorAll<HTMLElement>('.close'),
    ];
    expect(buttons).toHaveLength(2);

    const inner = dialog.querySelector('zwe-dialog')!;
    inner.isOpen = true;
    await wait();
    expect(toast.parentElement).toBe(inner);
    const { x, y } = buttons[1].getBoundingClientRect();
    expect(toast.shadowRoot!.elementFromPoint(x + 5, y + 5)).not.toBe(null);
    await userEvent.click(page.elementLocator(buttons[1]));
    await vi.waitFor(() =>
      expect(toast.shadowRoot!.querySelectorAll('.toast')).toHaveLength(1),
    );
    expect(inner.isOpen).toBe(true);

    inner.isOpen = false;
    expect(toast.parentElement).toBe(dialog);
    // Also when the page removes the whole dialog.
    dialog.remove();
    expect(toast.parentElement).toBe(document.body);
    expect(isShown()).toBe(false);
    toast.remove();
  });
});
