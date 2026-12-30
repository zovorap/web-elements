import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/tabs/tab/tab';
import '@components/tabs/tabs';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

const nextFrame = () =>
  new Promise(resolve => requestAnimationFrame(() => resolve(undefined)));

// Every tab is 100 pixels wide and the button for the menu is 60, whatever the font is.
const STYLE = `
  <style>
    main { font: 16px sans-serif; }
    zwe-tabs::part(tab) { inline-size: 100px; }
    zwe-tabs::part(more) { inline-size: 60px; padding-inline: 0; }
  </style>`;

const NAMES = ['a', 'b', 'c', 'd', 'e'];

const FIVE = NAMES.map(
  name => `<zwe-tab id="${name}" label="${name}">Text ${name}</zwe-tab>`,
).join('');

async function mount(width: number, attributes = '', tabs = FIVE) {
  root.innerHTML = `${STYLE}<div style="inline-size: ${width}px"><zwe-tabs ${attributes}>${tabs}</zwe-tabs></div>`;
  await settle();
  const el = root.querySelector('zwe-tabs')!;
  const box = el.parentElement!;
  const log: string[] = [];
  el.addEventListener('zweChange', event => log.push(event.detail.value));

  const find = (selector: string) =>
    el.shadowRoot!.querySelector<HTMLElement>(selector)!;

  const buttons = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.tab'),
  ];

  const text = (element?: Element | null) => element?.textContent?.trim();

  return {
    el,
    box,
    log,
    find,
    buttons,
    button: (name: string) => buttons().find(each => text(each) === name)!,
    tab: (id: string) => root.querySelector<HTMLZweTabElement>(`#${id}`)!,
    shown: () =>
      buttons()
        .filter(each => each.checkVisibility({ visibilityProperty: true }))
        .map(text)
        .join(''),
    hasMore: () => find('.more').checkVisibility({ visibilityProperty: true }),
    menu: () => [...el.shadowRoot!.querySelectorAll('.option')].map(text),
    isMenuOpen: () => find('#menu').matches(':popover-open'),
    selected: () => text(find('.tab[aria-selected="true"]')),
    panels: () =>
      [...el.querySelectorAll(':scope > zwe-tab')]
        .filter(tab =>
          tab.shadowRoot!.querySelector('.panel')!.checkVisibility(),
        )
        .map(tab => tab.id),
    focused: () => text(el.shadowRoot!.activeElement),
  };
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it('matches the snapshot', async () => {
    const { el } = await mount(
      900,
      'label="Things"',
      `<zwe-tab label="One" icon="info" badge="3">Text</zwe-tab>
       <zwe-tab label="Two" is-disabled>Text</zwe-tab>
       <button slot="end">Add</button>`,
    );
    expect(el).toMatchSnapshot();
  });

  it('matches the snapshot with an open menu', async () => {
    const { el, find } = await mount(300);
    find('.more').click();
    await settle();
    expect(el).toMatchSnapshot();
  });
});

describe('as an element of the page', () => {
  // A private method with the name of a browser one, such as `closest`, would replace it in the npm build.
  it.each(['zwe-tabs', 'zwe-tab'])(
    'keeps what the browser gives %s',
    async tag => {
      const { el, tab } = await mount(300);
      const element = tag === 'zwe-tabs' ? el : tab('a');

      const own = [
        ...Object.getOwnPropertyNames(element),
        ...Object.getOwnPropertyNames(Object.getPrototypeOf(element)),
      ];

      expect(
        own.filter(
          name => name !== 'constructor' && name in HTMLElement.prototype,
        ),
      ).toEqual([]);
      expect(element.closest('main')).toBe(root);
    },
  );
});

describe('the small variant', () => {
  it('takes less room, so more tabs fit', async () => {
    root.innerHTML = `
      <div style="inline-size: 330px; font: 16px sans-serif">
        <zwe-tabs>${FIVE.replaceAll('label="', 'label="Tab ')}</zwe-tabs>
      </div>`;
    await settle();
    const el = root.querySelector('zwe-tabs')!;
    const bar = el.shadowRoot!.querySelector<HTMLElement>('.bar')!;

    const hidden = () =>
      el.shadowRoot!.querySelectorAll('.tab.--hidden').length;

    const before = { height: bar.offsetHeight, hidden: hidden() };
    el.variant = 'small';
    await settle();
    expect(bar.offsetHeight).toBeLessThan(before.height);
    expect(hidden()).toBeLessThan(before.hidden);
  });
});

describe('the look of the open tab', () => {
  it.each(['default', 'small'])(
    'moves nothing when another tab opens, with variant %s',
    async variant => {
      const { el, buttons } = await mount(900, `variant="${variant}"`);

      const boxes = () =>
        buttons().map(each => JSON.stringify(each.getBoundingClientRect()));

      const before = boxes();
      const { offsetHeight } = el;
      el.value = 'c';
      await settle();
      expect(boxes()).toEqual(before);
      expect(el.offsetHeight).toBe(offsetHeight);
    },
  );

  it('can be changed with CSS variables', async () => {
    const { button } = await mount(
      900,
      'style="--zwe-tabs-active-color: rgb(1 2 3); --zwe-tabs-active-background: rgb(4 5 6); --zwe-tabs-active-border-color: rgb(7 8 9)"',
    );
    const style = getComputedStyle(button('a'));
    expect([
      style.color,
      style.backgroundColor,
      style.borderBlockEndColor,
    ]).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(7, 8, 9)']);
    expect(getComputedStyle(button('b')).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)',
    );
  });
});

describe('opening a tab', () => {
  it('starts with the first one that is not disabled', async () => {
    const { el, selected, panels } = await mount(
      900,
      '',
      `<zwe-tab id="a" label="a" is-disabled>A</zwe-tab><zwe-tab id="b" label="b">B</zwe-tab>`,
    );
    expect([el.value, selected(), panels()]).toEqual(['b', 'b', ['b']]);
  });

  it('opens with a click, and fires zweChange once', async () => {
    const { el, button, log, selected, panels } = await mount(900);
    await userEvent.click(button('c'));
    await settle();
    expect([el.value, selected(), panels()]).toEqual(['c', 'c', ['c']]);
    await userEvent.click(button('c'));
    expect(log).toEqual(['c']);
  });

  it('opens from code without an event', async () => {
    const { el, log, panels } = await mount(900, 'value="b"');
    expect(panels()).toEqual(['b']);
    el.value = 'd';
    await settle();
    expect(panels()).toEqual(['d']);
    expect(log).toEqual([]);
  });

  it('does not open a disabled one with a click', async () => {
    const { button, tab, log, panels } = await mount(900);
    tab('b').isDisabled = true;
    await settle();
    button('b').click();
    await settle();
    expect([panels(), log]).toEqual([['a'], []]);
  });

  it('uses its own value instead of the label', async () => {
    const { el, button, log } = await mount(
      900,
      'value="y"',
      `<zwe-tab value="x" label="a">A</zwe-tab><zwe-tab value="y" label="b">B</zwe-tab>`,
    );
    await userEvent.click(button('a'));
    expect([el.value, log]).toEqual(['x', ['x']]);
  });

  it('does not mix up tabs inside a tab', async () => {
    const { el, panels, buttons } = await mount(
      900,
      '',
      `<zwe-tab id="a" label="a">
        <zwe-tabs id="inner"><zwe-tab label="x">X</zwe-tab><zwe-tab label="y">Y</zwe-tab></zwe-tabs>
      </zwe-tab>
      <zwe-tab id="b" label="b">B</zwe-tab>`,
    );
    const inner = el.querySelector<HTMLZweTabsElement>('#inner')!;
    inner.value = 'y';
    await settle();
    expect(buttons()).toHaveLength(2);
    expect([el.value, panels()]).toEqual(['a', ['a']]);
  });
});

describe('changes from code', () => {
  it('waits for a tab that comes later', async () => {
    const { el, panels } = await mount(900, 'value="z"');
    expect([el.value, panels()]).toEqual(['z', ['a']]);
    el.insertAdjacentHTML('beforeend', '<zwe-tab id="z" label="z">Z</zwe-tab>');
    await settle();
    expect(panels()).toEqual(['z']);
  });

  it.each([
    ['the next one', 'c', 'd'],
    ['the one before it at the end', 'e', 'd'],
  ])('opens %s when the open tab is removed', async (_, removed, next) => {
    const { el, tab, log, panels } = await mount(900, `value="${removed}"`);
    tab(removed).remove();
    await settle();
    expect([el.value, panels(), log]).toEqual([next, [next], []]);
  });

  it('keeps the open tab when others are added or removed', async () => {
    const { el, tab, panels, buttons } = await mount(900, 'value="c"');
    tab('a').remove();
    el.insertAdjacentHTML('afterbegin', '<zwe-tab label="new">New</zwe-tab>');
    await settle();
    expect(panels()).toEqual(['c']);
    expect(buttons()).toHaveLength(5);
  });

  it('keeps the open tab when its label changes', async () => {
    const { el, tab, panels, selected } = await mount(900, 'value="b"');
    tab('b').label = 'B!';
    await settle();
    expect([el.value, panels(), selected()]).toEqual(['B!', ['b'], 'B!']);
  });

  it('leaves out a tab with the hidden attribute', async () => {
    const { tab, shown, panels } = await mount(900);
    tab('a').hidden = true;
    await settle();
    expect([shown(), panels()]).toEqual(['bcde', ['b']]);
    tab('a').hidden = false;
    await settle();
    expect(shown()).toBe('abcde');
  });

  it('starts again after all tabs were replaced', async () => {
    const { el, panels, find } = await mount(900);
    el.replaceChildren();
    await settle();
    expect(find('.more').checkVisibility({ visibilityProperty: true })).toBe(
      false,
    );
    el.innerHTML = '<zwe-tab id="x" label="x">X</zwe-tab>';
    await settle();
    expect([el.value, panels()]).toEqual(['x', ['x']]);
  });

  it('keeps the focus in the bar when the focused tab is removed', async () => {
    const { button, tab, focused } = await mount(900);
    button('a').focus();
    tab('a').remove();
    await settle();
    expect(focused()).toBe('b');
  });
});

describe('tabs that do not fit', () => {
  it.each([
    [500, 'abcde', false],
    [499, 'abcd', true],
    [360, 'abc', true],
    [359, 'ab', true],
  ])('at %i pixels', async (width, tabs, isMoreVisible) => {
    const { shown, hasMore } = await mount(width);
    expect([shown(), hasMore()]).toEqual([tabs, isMoreVisible]);
  });

  it('follows the width in the same frame, both ways', async () => {
    const { box, shown } = await mount(900);

    for (const [width, tabs] of [
      [300, 'ab'],
      [420, 'abc'],
      [500, 'abcde'],
      [200, 'a'],
    ] as const) {
      box.style.inlineSize = `${width}px`;
      // The first one runs before the browser looks for changed sizes, and the second one after it painted.
      await nextFrame();
      await nextFrame();
      expect(shown()).toBe(tabs);
    }
  });

  it('never makes the page wider or the bar higher', async () => {
    const { box, el, find } = await mount(900);
    const { offsetHeight } = find('.bar');

    for (let width = 880; width > 60; width -= 45) {
      box.style.inlineSize = `${width}px`;
      await nextFrame();
      await nextFrame();
      expect(find('.bar').offsetHeight).toBe(offsetHeight);
      expect(el.scrollWidth).toBeLessThanOrEqual(width);
      expect(box.scrollWidth).toBeLessThanOrEqual(width);
    }
  });

  it('settles at every width, without changing back and forth', async () => {
    const { box, find } = await mount(900, 'value="d"');
    let changes = 0;
    const observer = new MutationObserver(() => changes++);

    for (let width = 200; width < 520; width += 37) {
      box.style.inlineSize = `${width}.5px`;
      await nextFrame();
      await nextFrame();
      changes = 0;
      observer.observe(find('.tabs'), { attributes: true, subtree: true });
      await nextFrame();
      await nextFrame();
      await nextFrame();
      expect(changes).toBe(0);
      observer.disconnect();
    }
  });

  it('follows a label that gets longer', async () => {
    const { el, tab, shown } = await mount(
      400,
      'style="--zwe-tabs-padding-inline: 0px"',
    );
    root.querySelector('style')!.textContent =
      'zwe-tabs::part(tab) { min-inline-size: 60px; }';
    await settle();
    expect(shown()).toBe('abcde');
    tab('a').label = 'A label that is a lot longer';
    await settle();
    expect(el.shadowRoot!.querySelector('.more')!.className).not.toContain(
      '--hidden',
    );
  });

  it('follows the content of the end slot', async () => {
    const { el, shown } = await mount(516);
    expect(shown()).toBe('abcde');
    el.insertAdjacentHTML(
      'beforeend',
      '<div slot="end" style="inline-size: 100px"></div>',
    );
    await settle();
    expect(shown()).toBe('abc');
    el.querySelector<HTMLElement>('[slot="end"]')!.style.inlineSize = '200px';
    await settle();
    expect(shown()).toBe('ab');
    el.querySelector('[slot="end"]')!.remove();
    await settle();
    expect(shown()).toBe('abcde');
  });

  it('never puts the button over the open tab', async () => {
    const { button, find } = await mount(
      150,
      'value="c"',
      `${FIVE}<button slot="end">Edit everything</button>`,
    );
    const tab = find('.tablist').getBoundingClientRect();
    const more = find('.more').getBoundingClientRect();
    expect(button('c').checkVisibility()).toBe(true);
    expect(tab.width).toBeGreaterThan(20);
    expect(tab.right).toBeLessThanOrEqual(more.left + 0.5);
  });

  it('shows how many tabs are in the menu', async () => {
    const { box, find } = await mount(360);
    const label = () => find('.more-label').textContent;
    expect(label()).toBe('+2 more');
    expect(find('.more').getAttribute('aria-label')).toBe('+2 more tabs');
    box.style.inlineSize = '260px';
    await settle();
    expect(label()).toBe('+3 more');
    expect(find('.more').getAttribute('aria-label')).toBe('+3 more tabs');
    // Only the number next to a tab that is cut off.
    box.style.inlineSize = '110px';
    await settle();
    expect(label()).toBe('+4');
    expect(find('.more').getAttribute('aria-label')).toBe('+4 more tabs');
    find('.more').click();
    await settle();
    expect(find('#list').getAttribute('aria-label')).toBe('+4 more tabs');
  });

  it('takes other texts, with the number anywhere', async () => {
    const { el, find } = await mount(
      260,
      'more-label="nog {count}" menu-label="nog {count} tabbladen"',
    );
    expect(find('.more-label').textContent).toBe('nog 3');
    expect(find('.more').getAttribute('aria-label')).toBe('nog 3 tabbladen');
    el.moreLabel = 'Meer';
    await settle();
    expect(find('.more-label').textContent).toBe('Meer');
  });

  it('stays stable while the number goes from 9 to 10', async () => {
    root.innerHTML = `<div style="font: 16px sans-serif"><zwe-tabs>${Array.from({ length: 14 }, (_, i) => `<zwe-tab label="Tab ${i}">Text</zwe-tab>`).join('')}</zwe-tabs></div>`;
    await settle();
    const box = root.querySelector<HTMLElement>('div')!;
    const { shadowRoot } = root.querySelector('zwe-tabs')!;
    const tabs = shadowRoot!.querySelector<HTMLElement>('.tabs')!;
    const more = shadowRoot!.querySelector<HTMLElement>('.more')!;
    const counts: number[] = [];
    let errors = 0;
    const onError = () => errors++;
    window.addEventListener('error', onError);

    for (let width = 580; width >= 400; width -= 3) {
      box.style.inlineSize = `${width}px`;
      await nextFrame();
      await nextFrame();
      const text = more.textContent;
      const hidden = tabs.querySelectorAll('.tab.--hidden').length;
      expect(text).toBe(`+${hidden} more`);
      expect(more.getBoundingClientRect().right).toBeLessThanOrEqual(
        tabs.getBoundingClientRect().right + 0.5,
      );
      await nextFrame();
      expect(more.textContent).toBe(text);
      counts.push(hidden);
    }

    window.removeEventListener('error', onError);
    expect(errors).toBe(0);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(counts).toContain(9);
    expect(counts).toContain(10);
  });

  it('keeps room for the open tab when the end slot is too wide', async () => {
    const { el, find, selected } = await mount(
      300,
      'value="c"',
      `${FIVE}<div slot="end">${'long text '.repeat(20)}</div>`,
    );
    expect(find('.tabs').offsetWidth).toBe(160);
    expect(selected()).toBe('c');
    expect(el.scrollWidth).toBe(300);
  });

  it('always shows the open tab', async () => {
    const { el, box, shown } = await mount(360, 'value="e"');
    expect(shown()).toBe('abe');
    el.value = 'd';
    await settle();
    expect(shown()).toBe('abd');
    box.style.inlineSize = '80px';
    await settle();
    expect(shown()).toBe('d');
  });

  it('does not move tabs around when another visible one opens', async () => {
    const { button, shown } = await mount(360, 'value="e"');
    await userEvent.click(button('a'));
    await settle();
    expect(shown()).toBe('abe');
  });

  it('finds out what fits when a hidden part of the page is shown', async () => {
    const { box, shown } = await mount(300);
    box.style.display = 'none';
    await settle();
    box.style.inlineSize = '420px';
    box.style.display = '';
    await settle();
    expect(shown()).toBe('abc');
  });
});

describe('the menu', () => {
  it('has the tabs that do not fit, and opens the chosen one', async () => {
    const page = await mount(360);
    await userEvent.click(page.find('.more'));
    await settle();
    expect([page.isMenuOpen(), page.menu()]).toEqual([true, ['d', 'e']]);
    await userEvent.click(page.find('#option-1'));
    await settle();
    expect(page.isMenuOpen()).toBe(false);
    expect([page.shown(), page.selected()]).toEqual(['abe', 'e']);
    expect([page.focused(), page.log]).toEqual(['e', ['e']]);
  });

  it('closes with a click on the button or next to it', async () => {
    const { find, isMenuOpen } = await mount(360);
    await userEvent.click(find('.more'));
    await settle();
    await userEvent.click(find('.more'));
    await settle();
    expect(isMenuOpen()).toBe(false);
    await userEvent.click(find('.more'));
    await settle();
    expect(isMenuOpen()).toBe(true);
    await userEvent.click(find('.tab'));
    await settle();
    expect(isMenuOpen()).toBe(false);
  });

  it('closes when other tabs fit, and the focus stays in the bar', async () => {
    const { box, find, isMenuOpen, focused } = await mount(360);
    find('.more').click();
    await settle();
    box.style.inlineSize = '600px';
    await settle();
    expect([isMenuOpen(), focused()]).toEqual([false, 'a']);
  });

  it('closes when the element gets another width', async () => {
    const { box, find, isMenuOpen, shown } = await mount(360);
    find('.more').click();
    await settle();
    box.style.inlineSize = '390px';
    await settle();
    expect([isMenuOpen(), shown()]).toEqual([false, 'abc']);
  });

  it('works with the keyboard', async () => {
    const page = await mount(260);
    page.find('.more').focus();
    await press('{ArrowDown}');
    const active = () => page.find('.option.--active')?.textContent?.trim();
    expect([page.isMenuOpen(), active()]).toEqual([true, 'c']);
    expect(page.find('#list').getAttribute('aria-activedescendant')).toBe(
      'option-0',
    );
    await press('{ArrowDown}');
    expect(active()).toBe('d');
    await press('e');
    expect(active()).toBe('e');
    await press('{Escape}');
    expect([page.isMenuOpen(), page.focused()]).toEqual([false, '+3 more']);
    await press('{ArrowUp}');
    expect(active()).toBe('e');
    expect(page.log).toEqual([]);
    await press('{Enter}');
    expect([page.log, page.focused(), page.shown()]).toEqual([
      ['e'],
      'e',
      'ae',
    ]);
  });

  it('opens with Enter and closes with Tab', async () => {
    const { find, isMenuOpen, el } = await mount(260);
    find('.more').focus();
    await press('{Enter}');
    expect(isMenuOpen()).toBe(true);
    await press('{Tab}');
    expect(isMenuOpen()).toBe(false);
    expect(document.activeElement).toBe(el.querySelector('#a'));
  });

  it('skips disabled tabs', async () => {
    const { find, tab, isMenuOpen, log } = await mount(260);
    tab('c').isDisabled = true;
    await settle();
    find('.more').focus();
    await press('{ArrowDown}');
    expect(find('.option.--active').textContent).toBe('d');
    find('#option-0').click();
    await settle();
    expect([isMenuOpen(), log]).toEqual([true, []]);
  });
});

describe('keyboard', () => {
  it('opens tabs with the arrow keys, Home and End', async () => {
    const { tab, button, focused, log } = await mount(900);
    tab('b').isDisabled = true;
    await settle();
    button('a').focus();
    await press('{ArrowRight}');
    expect(focused()).toBe('c');
    await press('{ArrowLeft}');
    await press('{ArrowLeft}');
    expect(focused()).toBe('e');
    await press('{Home}');
    await press('{End}');
    expect(log).toEqual(['c', 'a', 'e', 'a', 'e']);
  });

  it('also goes to the button for the menu', async () => {
    const { button, focused, log } = await mount(260);
    button('b').focus();
    await press('{ArrowRight}');
    expect([focused(), log]).toEqual(['+3 more', []]);
    await press('{ArrowRight}');
    expect(focused()).toBe('a');
  });

  it('follows right-to-left text', async () => {
    const { button, focused, find } = await mount(260, 'dir="rtl"');
    button('a').focus();
    await press('{ArrowLeft}');
    expect(focused()).toBe('b');
    await press('{ArrowRight}');
    expect(focused()).toBe('a');
    expect(button('a').getBoundingClientRect().left).toBeGreaterThan(
      find('.more').getBoundingClientRect().left,
    );
  });

  it('stops once in the tabs, at the button and at the content', async () => {
    const { button, focused, tab } = await mount(260, 'value="b"');
    button('b').focus();
    await press('{Tab}');
    expect(focused()).toBe('+3 more');
    await press('{Tab}');
    expect(document.activeElement).toBe(tab('b'));
    await press('{Shift>}{Tab}{/Shift}');
    await press('{Shift>}{Tab}{/Shift}');
    expect(focused()).toBe('b');
  });

  it('leaves the arrow keys alone in the content', async () => {
    const { log } = await mount(
      900,
      '',
      `<zwe-tab label="a"><input id="field"></zwe-tab><zwe-tab label="b">B</zwe-tab>`,
    );
    root.querySelector<HTMLElement>('#field')!.focus();
    await press('{ArrowRight}');
    expect(document.activeElement?.id).toBe('field');
    expect(log).toEqual([]);
  });
});
