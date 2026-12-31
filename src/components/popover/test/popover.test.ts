import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/dialog/dialog';
import '@components/icon/icon';
import '@components/input/input';
import '@components/popover/popover';
import '@components/select/select';
import '@components/toast/toast';
import '@components/tooltip/tooltip';
import { dialogService } from '@services/dialog.service';
import { toastService } from '@services/toast.service';

const root = document.createElement('main');
const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));
const TRIGGER = '<button slot="trigger" type="button">Filters</button>';
const FIELDS = '<input id="first"><input id="last">';
const LONG = '<p>Text</p>'.repeat(200);

const boxOf = (popover: Element) =>
  popover.shadowRoot!.querySelector<HTMLElement>('.box')!;

const isShown = (popover: Element) => boxOf(popover).matches(':popover-open');

const byId = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;

/** Puts the popover between two buttons, and returns what the tests need. */
async function mount(content = 'Hello', attributes = '', trigger = TRIGGER) {
  root.innerHTML = `
    <button id="before">Before</button>
    <zwe-popover ${attributes}>${trigger}${content}</zwe-popover>
    <button id="after">After</button>`;
  await wait();

  return setUp(root.querySelector('zwe-popover')!);
}

function setUp(popover: HTMLZwePopoverElement) {
  const log = vi.fn();

  for (const name of ['zweOpen', 'zweBeforeClose', 'zweClose']) {
    popover.addEventListener(name, event =>
      log(name, (event as CustomEvent).detail?.reason),
    );
  }

  return {
    popover,
    trigger: popover.querySelector<HTMLElement>('[slot="trigger"]')!,
    box: boxOf(popover),
    log,
    find: (selector: string) =>
      popover.shadowRoot!.querySelector<HTMLElement>(selector)!,
  };
}

async function click(element: Element) {
  await userEvent.click(page.elementLocator(element));
  await wait();
}

/** Clicks in the corner of the window. */
async function clickOutside() {
  await userEvent.click(document.documentElement, { position: { x: 3, y: 3 } });
  await wait();
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await wait();
}

beforeEach(() => {
  root.style.cssText = '--zwe-duration: 0s; padding: 100px 150px';
  document.body.append(root);
});

afterEach(async () => {
  dialogService.close();
  root.replaceChildren();
  root.remove();
  await wait();
});

describe('markup', () => {
  it.each([
    ['closed', 'heading="Title"'],
    ['open', 'heading="Title" is-open close-label="Hide"'],
    ['without a heading', 'is-open'],
    ['only closed by the trigger', 'heading="Title" is-open closed-by="none"'],
    ['nothing above the content', 'is-open closed-by="none"'],
  ])('matches the snapshot: %s', async (_name, attributes) => {
    const { popover, box } = await mount('Hello', attributes);
    // The position depends on the fonts.
    box.removeAttribute('style');
    expect(popover).toMatchSnapshot();
  });

  it('does not change the layout', async () => {
    const { trigger } = await mount(
      'Hello',
      '',
      '<div slot="trigger">Text</div>',
    );
    expect(trigger.offsetWidth).toBe(root.clientWidth - 300);
  });
});

describe('opening and closing', () => {
  it('opens and closes with a click on the trigger', async () => {
    const { popover, trigger, log } = await mount();
    await click(trigger);
    expect(isShown(popover)).toBe(true);
    expect(popover.isOpen).toBe(true);
    await click(trigger);
    expect(isShown(popover)).toBe(false);
    expect(log.mock.calls).toEqual([
      ['zweOpen', undefined],
      ['zweBeforeClose', 'trigger'],
      ['zweClose', 'trigger'],
    ]);
  });

  it('closes with the close button', async () => {
    const { popover, trigger, log, find } = await mount();
    await click(trigger);
    await click(find('.close'));
    expect(isShown(popover)).toBe(false);
    expect(log).toHaveBeenLastCalledWith('zweClose', 'button');
  });

  it('opens and closes from code, which nothing can stop', async () => {
    const { popover, log } = await mount();
    popover.addEventListener('zweBeforeClose', e => e.preventDefault());
    popover.isOpen = true;
    await wait();
    expect(isShown(popover)).toBe(true);
    popover.isOpen = false;
    await wait();
    expect(isShown(popover)).toBe(false);
    expect(log.mock.calls).toEqual([
      ['zweOpen', undefined],
      ['zweClose', 'code'],
    ]);
  });

  it.each([
    ['any', false, false],
    ['button', false, true],
    ['none', true, true],
  ])(
    'closed-by="%s"',
    async (closedBy, isOpenAfterEscape, isOpenAfterOutside) => {
      const { popover, trigger } = await mount(
        'Hello',
        `closed-by="${closedBy}"`,
      );
      await click(trigger);
      await press('{Escape}');
      expect(isShown(popover)).toBe(isOpenAfterEscape);
      popover.isOpen = true;
      await wait();
      await clickOutside();
      expect(isShown(popover)).toBe(isOpenAfterOutside);
      popover.isOpen = true;
      await wait();
      await click(trigger);
      expect(isShown(popover)).toBe(false);
    },
  );

  it('stays open as often as the app wants', async () => {
    const { popover, trigger, log, find } = await mount();
    popover.addEventListener('zweBeforeClose', e => e.preventDefault());
    await click(trigger);
    log.mockClear();
    await press('{Escape}{Escape}');
    await clickOutside();
    await click(find('.close'));
    await click(trigger);
    expect(isShown(popover)).toBe(true);
    expect(log.mock.calls).toEqual(
      ['escape', 'escape', 'outside', 'button', 'trigger'].map(reason => [
        'zweBeforeClose',
        reason,
      ]),
    );
  });

  it('stays open when people select text and let go outside', async () => {
    const { popover, trigger, box } = await mount('<p>Hello</p>');
    await click(trigger);
    const options = { bubbles: true, composed: true };
    popover
      .querySelector('p')!
      .dispatchEvent(new PointerEvent('pointerdown', options));
    document.body.dispatchEvent(new PointerEvent('pointerup', options));
    await wait();
    expect(box.matches(':popover-open')).toBe(true);
  });

  it('stays open when a finger scrolls the page', async () => {
    const { popover, trigger } = await mount();
    await click(trigger);
    const options = { bubbles: true, composed: true, pointerType: 'touch' };
    document.body.dispatchEvent(new PointerEvent('pointerdown', options));
    document.body.dispatchEvent(new PointerEvent('pointercancel', options));
    await wait();
    expect(isShown(popover)).toBe(true);
  });

  it('closes with a form that has method="dialog", unless the app stops it', async () => {
    const { popover, trigger, log } = await mount(
      '<form method="dialog"><button id="send">Apply</button></form>',
    );
    const stop = (event: Event) => event.preventDefault();
    await click(trigger);
    popover.addEventListener('submit', stop);
    await click(byId('send'));
    expect(isShown(popover)).toBe(true);
    popover.removeEventListener('submit', stop);
    await click(byId('send'));
    expect(isShown(popover)).toBe(false);
    expect(log).toHaveBeenLastCalledWith('zweClose', 'submit');
  });

  it('closes when it is taken off the page, but not when it moves', async () => {
    const { popover, trigger, log } = await mount();
    await click(trigger);
    log.mockClear();
    root.prepend(popover);
    await wait();
    expect(isShown(popover)).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(log).not.toHaveBeenCalled();
    popover.remove();
    await wait();
    expect(popover.isOpen).toBe(false);
    expect(log.mock.calls).toEqual([['zweClose', 'code']]);
  });

  it('closes when the trigger is hidden', async () => {
    const { popover, trigger } = await mount();
    await click(trigger);
    root.style.display = 'none';
    await vi.waitFor(() => expect(popover.isOpen).toBe(false));
  });

  it('waits for a trigger', async () => {
    const { popover } = await mount('Hello', 'is-open', '');
    expect(isShown(popover)).toBe(false);
    popover.insertAdjacentHTML('afterbegin', TRIGGER);
    await wait();
    expect(isShown(popover)).toBe(true);
    popover.querySelector('button')!.remove();
    await wait();
    expect(popover.isOpen).toBe(false);
  });
});

describe('focus', () => {
  it('goes to the content, and back to the trigger', async () => {
    const { popover, trigger, find } = await mount(FIELDS);
    await click(trigger);
    expect(popover.shadowRoot!.activeElement).toBe(find('.content'));
    await press('{Tab}');
    expect(document.activeElement).toBe(byId('first'));
    await press('{Escape}');
    expect(document.activeElement).toBe(trigger);
  });

  it('goes to what has autofocus, also when code opens it', async () => {
    const { popover, trigger } = await mount('<input><input autofocus id="a">');
    await click(trigger);
    expect(document.activeElement).toBe(byId('a'));
    await press('{Escape}');
    byId('before').focus();
    popover.isOpen = true;
    await wait();
    expect(document.activeElement).toBe(byId('a'));
  });

  it('stays where it is when code opens and closes it', async () => {
    const { popover } = await mount(FIELDS);
    byId('before').focus();
    popover.isOpen = true;
    await wait();
    expect(document.activeElement).toBe(byId('before'));
    popover.isOpen = false;
    await wait();
    expect(document.activeElement).toBe(byId('before'));
  });

  it('stays on what people click outside', async () => {
    const { popover, trigger } = await mount(FIELDS, 'placement="top"');
    await click(trigger);
    await click(byId('after'));
    expect(isShown(popover)).toBe(false);
    expect(document.activeElement).toBe(byId('after'));
  });

  it.each([
    ['any', false],
    ['button', true],
  ])(
    'goes on to the page with the Tab key: closed-by="%s"',
    async (closedBy, isOpen) => {
      const { popover, trigger, log } = await mount(
        FIELDS,
        `closed-by="${closedBy}"`,
      );
      await click(trigger);
      byId('last').focus();
      expect(isShown(popover)).toBe(true);
      await press('{Tab}');
      expect(document.activeElement).toBe(byId('after'));
      expect(isShown(popover)).toBe(isOpen);
      expect(log.mock.calls.length).toBe(isOpen ? 1 : 3);
    },
  );

  it('stays open when Shift and Tab go back to the trigger', async () => {
    const { popover, trigger, find } = await mount(FIELDS);
    await click(trigger);
    find('.close').focus();
    await press('{Shift>}{Tab}{/Shift}');
    expect(document.activeElement).toBe(trigger);
    expect(isShown(popover)).toBe(true);
  });
});

describe('trigger', () => {
  it('tells screen readers whether it is open', async () => {
    const { trigger, box } = await mount();
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // The name of a popover without a heading.
    expect(box.getAttribute('aria-label')).toBe('Filters');
  });

  it.each(['{Enter}', ' '])(
    'can be an icon, which works with the key "%s"',
    async key => {
      const { popover, trigger, box } = await mount(
        'Hello',
        '',
        '<zwe-icon slot="trigger" name="info" label="More"></zwe-icon>',
      );
      expect(trigger.getAttribute('role')).toBe('button');
      byId('before').focus();
      await press('{Tab}');
      expect(document.activeElement).toBe(trigger);
      await press(key);
      expect(isShown(popover)).toBe(true);
      expect(box.getAttribute('aria-label')).toBe('More');
      trigger.focus();
      await press(key);
      expect(isShown(popover)).toBe(false);
    },
  );

  it('does not use the label around an icon', async () => {
    root.innerHTML = `
      <label>
        Name <input id="field">
        <zwe-popover><zwe-icon slot="trigger" name="info"></zwe-icon>Hello</zwe-popover>
      </label>`;
    await wait();
    const popover = root.querySelector('zwe-popover')!;
    await click(popover.querySelector('zwe-icon')!);
    expect(isShown(popover)).toBe(true);
    expect(document.activeElement).not.toBe(byId('field'));
  });

  it.each([
    ['button', '<button>Filters</button>'],
    ['icon', '<zwe-icon name="info"></zwe-icon>'],
  ])('can have a tooltip: %s', async (_name, content) => {
    const { popover, box } = await mount(
      'Hello',
      '',
      `<zwe-tooltip slot="trigger" content="Help" delay="0">${content}</zwe-tooltip>`,
    );
    const tooltip = popover.querySelector('zwe-tooltip')!;
    const trigger = tooltip.firstElementChild as HTMLElement;
    const bubble = tooltip.shadowRoot!.querySelector('.tooltip')!;
    await userEvent.hover(page.elementLocator(trigger));
    await wait();
    expect(bubble.matches(':popover-open')).toBe(true);

    await click(trigger);
    expect(isShown(popover)).toBe(true);
    expect(bubble.matches(':popover-open')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('role') ?? 'button').toBe('button');
    expect(trigger.tabIndex).toBe(0);
    expect(box.getBoundingClientRect().top).toBeCloseTo(
      trigger.getBoundingClientRect().bottom + 6,
      0,
    );

    // A changed text makes the tooltip look at its element again.
    tooltip.content = 'Other help';
    await wait();
    expect(trigger.tabIndex).toBe(0);
    expect(trigger.getAttribute('role') ?? 'button').toBe('button');
  });

  it('can be replaced while it is open, and the old one gets everything back', async () => {
    const { popover, trigger, box } = await mount(
      'Hello',
      '',
      '<span slot="trigger">Text</span>',
    );
    await click(trigger);
    const next = document.createElement('button');
    next.slot = 'trigger';
    next.style.cssText = 'position: fixed; left: 300px; top: 20px';
    next.textContent = 'Next';
    trigger.replaceWith(next);
    await wait();
    expect(trigger.outerHTML).toBe('<span slot="trigger">Text</span>');
    expect(isShown(popover)).toBe(true);
    expect(next.getAttribute('aria-expanded')).toBe('true');
    expect(box.getBoundingClientRect().top).toBeCloseTo(
      next.getBoundingClientRect().bottom + 6,
      0,
    );
  });
});

describe('with other elements', () => {
  it('stays open for the menu of a select, which gets Escape first', async () => {
    const { popover, trigger } = await mount(
      '<zwe-select label="Role"><option value="a">A</option><option value="b">B</option></zwe-select>',
    );
    const select = popover.querySelector('zwe-select')!;
    const find = (selector: string) =>
      select.shadowRoot!.querySelector<HTMLElement>(selector)!;
    await click(trigger);
    await click(select);
    expect(find('.menu').matches(':popover-open')).toBe(true);
    await click(find('#option-1'));
    expect(select.value).toBe('b');
    expect(isShown(popover)).toBe(true);
    await click(select);
    await press('{Escape}');
    expect(find('.menu').matches(':popover-open')).toBe(false);
    expect(isShown(popover)).toBe(true);
    await press('{Escape}');
    expect(isShown(popover)).toBe(false);
  });

  it('closes before the dialog around it, and shows on top of that', async () => {
    root.innerHTML = `<zwe-dialog heading="Title" closed-by="any" is-open><zwe-popover>${TRIGGER}<input></zwe-popover></zwe-dialog>`;
    await wait();
    const dialog = root.querySelector('zwe-dialog')!;
    const { popover, trigger, box } = setUp(
      dialog.querySelector('zwe-popover')!,
    );
    await click(trigger);
    const { x, y } = box.getBoundingClientRect();
    expect(document.elementFromPoint(x + 5, y + 5)).toBe(popover);
    await press('{Escape}');
    expect(isShown(popover)).toBe(false);
    expect(dialog.isOpen).toBe(true);
    await press('{Escape}');
    expect(dialog.isOpen).toBe(false);
  });

  it('closes with the dialog around it', async () => {
    root.innerHTML = `<zwe-dialog heading="Title" is-open><zwe-popover>${TRIGGER}Hello</zwe-popover></zwe-dialog>`;
    await wait();
    const dialog = root.querySelector('zwe-dialog')!;
    const popover = dialog.querySelector('zwe-popover')!;
    await click(popover.querySelector('button')!);
    dialog.isOpen = false;
    await vi.waitFor(() => expect(popover.isOpen).toBe(false));
  });

  it('does not open in a dialog that is closed', async () => {
    root.innerHTML = `<zwe-dialog><zwe-popover is-open>${TRIGGER}Hello</zwe-popover></zwe-dialog>`;
    await wait();
    expect(root.querySelector('zwe-popover')!.isOpen).toBe(false);
  });

  it('keeps a form in it from closing the dialog around it', async () => {
    root.innerHTML = `
      <zwe-dialog heading="Title" is-open>
        <zwe-popover>${TRIGGER}<form method="dialog"><button id="send">Apply</button></form></zwe-popover>
      </zwe-dialog>`;
    await wait();
    const popover = root.querySelector('zwe-popover')!;
    await click(popover.querySelector('button')!);
    await click(byId('send'));
    expect(isShown(popover)).toBe(false);
    expect(root.querySelector('zwe-dialog')!.isOpen).toBe(true);
  });

  it('stays open behind a dialog that asks something', async () => {
    const { popover, trigger, log } = await mount(FIELDS);
    await click(trigger);
    await press('{Tab}');
    log.mockClear();
    const answer = dialogService.confirm({ title: 'Sure?' });
    await wait();
    await clickOutside();
    expect(isShown(popover)).toBe(true);
    await press('{Escape}');
    expect(await answer).toBe(false);
    await wait();
    expect(isShown(popover)).toBe(true);
    expect(document.activeElement).toBe(byId('first'));
    expect(log).not.toHaveBeenCalled();
    await press('{Escape}');
    expect(isShown(popover)).toBe(false);
  });

  it('stays open when people close a message', async () => {
    const { popover, trigger } = await mount();
    await click(trigger);
    await toastService.show({
      title: 'Saved',
      type: 'error',
      position: 'bottom-right',
    });
    await wait();
    const toast = document.querySelector('body > zwe-toast')!;
    await click(toast.shadowRoot!.querySelector('.close')!);
    expect(isShown(popover)).toBe(true);
    await toastService.close();
  });

  it('can be inside another one', async () => {
    const { popover, trigger } = await mount(
      `<zwe-popover id="inner">${TRIGGER}<p>Hello</p></zwe-popover><p id="text">Text</p>`,
    );
    const inner = byId('inner');
    const open = async () => {
      popover.isOpen = false;
      await wait();
      await click(trigger);
      await click(inner.querySelector('button')!);
      expect([isShown(popover), isShown(inner)]).toEqual([true, true]);
    };

    await open();
    await click(inner.querySelector('p')!);
    expect([isShown(popover), isShown(inner)]).toEqual([true, true]);
    await press('{Escape}');
    expect([isShown(popover), isShown(inner)]).toEqual([true, false]);

    await open();
    await clickOutside();
    expect([isShown(popover), isShown(inner)]).toEqual([false, false]);
  });

  it('closes when people open another one', async () => {
    root.innerHTML = [1, 2]
      .map(
        n =>
          `<zwe-popover id="p${n}" placement="top"><button slot="trigger">${n}</button>Hello</zwe-popover>`,
      )
      .join('');
    await wait();
    await click(byId('p1').querySelector('button')!);
    await click(byId('p2').querySelector('button')!);
    expect(isShown(byId('p1'))).toBe(false);
    expect(isShown(byId('p2'))).toBe(true);
  });
});

describe('position', () => {
  const at = (style: string) =>
    `<button slot="trigger" style="position: fixed; width: 90px; height: 40px; ${style}">Filters</button>`;

  it.each([
    ['bottom-start', undefined, 6],
    ['bottom-start', 20, 20],
    ['bottom-start', -10, -10],
  ])(
    'uses placement and distance: %s, %s',
    async (placement, distance, gap) => {
      const { trigger, box } = await mount(
        'Hello',
        `placement="${placement}" ${distance === undefined ? '' : `distance="${distance}"`}`,
        at('left: 100px; top: 50px'),
      );
      await click(trigger);
      const target = trigger.getBoundingClientRect();
      const { left, top } = box.getBoundingClientRect();
      expect(left).toBeCloseTo(target.left, 0);
      expect(top).toBeCloseTo(target.bottom + gap, 0);
    },
  );

  it('ignores a negative distance on another side', async () => {
    const { trigger, box } = await mount(
      'Hello',
      'distance="-10"',
      at('left: 100px; bottom: 0'),
    );
    await click(trigger);
    expect(box.getBoundingClientRect().bottom).toBeCloseTo(
      trigger.getBoundingClientRect().top - 6,
      0,
    );
  });

  it('changes while it is open', async () => {
    const { popover, trigger, box } = await mount(
      'Hello',
      '',
      at('left: 50px; top: 100px'),
    );
    await click(trigger);
    popover.placement = 'end';
    popover.distance = 12;
    await wait();
    expect(box.getBoundingClientRect().left).toBeCloseTo(
      trigger.getBoundingClientRect().right + 12,
      0,
    );
  });

  it('scrolls long content next to the trigger, and keeps the heading and the scroll position', async () => {
    const { trigger, box, find } = await mount(
      LONG,
      'heading="Title"',
      at('left: 100px; top: 50px'),
    );
    await click(trigger);
    await wait(100);
    const content = find('.content');
    const { top, bottom } = box.getBoundingClientRect();
    expect(top).toBeCloseTo(trigger.getBoundingClientRect().bottom + 6, 0);
    expect(bottom).toBeCloseTo(document.documentElement.clientHeight - 8, 0);
    expect(content.classList.contains('--scrollable')).toBe(true);
    expect(content.tabIndex).toBe(0);

    content.scrollTop = 200;
    trigger.style.top = '60px';
    await wait(100);
    expect(box.getBoundingClientRect().top).toBeCloseTo(top + 10, 0);
    expect(content.scrollTop).toBe(200);
    expect(find('.header').getBoundingClientRect().top).toBeGreaterThanOrEqual(
      box.getBoundingClientRect().top,
    );
  });

  it('makes room when the content changes', async () => {
    const { popover, trigger, box } = await mount(
      '<div id="part" style="height: 20px"></div>',
      '',
      at('left: 100px; bottom: 100px'),
    );
    await click(trigger);
    expect(box.getBoundingClientRect().top).toBeGreaterThan(
      trigger.getBoundingClientRect().bottom,
    );
    byId('part').style.height = '200px';
    await wait(100);
    expect(box.getBoundingClientRect().bottom).toBeCloseTo(
      trigger.getBoundingClientRect().top - 6,
      0,
    );
    expect(isShown(popover)).toBe(true);
  });

  it('is not cut off by a scrolling box, and follows the trigger', async () => {
    root.innerHTML = `
      <div style="overflow: auto; height: 60px">
        <zwe-popover>${TRIGGER}Hello</zwe-popover>
        <div style="height: 500px"></div>
      </div>`;
    await wait();
    const { popover, trigger, box } = setUp(root.querySelector('zwe-popover')!);
    await click(trigger);
    const { x, y } = box.getBoundingClientRect();
    expect(document.elementFromPoint(x + 5, y + 5)).toBe(popover);
    root.querySelector('div')!.scrollTop = 5;
    await wait();
    expect(box.getBoundingClientRect().y).toBeCloseTo(y - 5, 0);
  });

  it('fits on a phone, without scrolling sideways', async () => {
    const { innerWidth, innerHeight } = window;
    await page.viewport(320, 600);
    const { trigger, box, find } = await mount(
      `<p>${'word '.repeat(80)}</p><p>${'x'.repeat(200)}</p>`,
      'heading="Title" placement="end"',
      at('right: 0; top: 100px'),
    );
    await click(trigger);
    const { left, right } = box.getBoundingClientRect();
    expect(left).toBeGreaterThanOrEqual(8);
    expect(right).toBeLessThanOrEqual(312);
    expect(find('.content').scrollWidth).toBe(find('.content').clientWidth);
    await page.viewport(innerWidth, innerHeight);
  });
});

describe('style', () => {
  it('does not take over the look of a heading around it', async () => {
    root.innerHTML = `<h1>Title <zwe-popover>${TRIGGER}Hello</zwe-popover></h1>`;
    await wait();
    const style = getComputedStyle(boxOf(root.querySelector('zwe-popover')!));
    expect(style.fontSize).toBe('16px');
    expect(style.fontWeight).toBe('400');
  });

  it('can be restyled', async () => {
    const { trigger, box, find } = await mount(
      'A text that needs a few lines',
      'heading="Title" style="--zwe-popover-color: rgb(1, 2, 3); --zwe-popover-background: rgb(4, 5, 6); --zwe-popover-border-color: rgb(7, 8, 9); --zwe-popover-width: 150px; --zwe-popover-padding: 10px"',
    );
    await click(trigger);
    const style = getComputedStyle(box);
    expect(style.color).toBe('rgb(1, 2, 3)');
    expect(style.backgroundColor).toBe('rgb(4, 5, 6)');
    expect(style.borderTopColor).toBe('rgb(7, 8, 9)');
    expect(box.offsetWidth).toBeLessThanOrEqual(150);
    expect(getComputedStyle(find('.inner')).paddingInlineStart).toBe('10px');
  });
});
