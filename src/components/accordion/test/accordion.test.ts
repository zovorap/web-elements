import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/accordion/accordion';
import '@components/accordion/accordion-item/accordion-item';
import '@components/icon/icon';

type Item = HTMLZweAccordionItemElement;

const root = document.createElement('main');
const item = (id: string) => root.querySelector<Item>(`#${id}`)!;
const button = (id: string) => item(id).shadowRoot!.querySelector('button')!;
const openIds = () =>
  [...root.querySelectorAll<Item>('zwe-accordion-item')]
    .filter(i => i.isOpen)
    .map(i => i.id);
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
}

const three = (attrs = '') => `
  <zwe-accordion ${attrs}>
    <zwe-accordion-item id="a" heading="First" is-open>One</zwe-accordion-item>
    <zwe-accordion-item id="b" heading="Second">Two <input id="field"></zwe-accordion-item>
    <zwe-accordion-item id="c" heading="Third">Three</zwe-accordion-item>
  </zwe-accordion>`;

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it('matches the snapshot', async () => {
    await mount(three());
    expect(root.firstElementChild).toMatchSnapshot();
  });

  it('matches the snapshot with is-multiple and a heading level', async () => {
    await mount(three('is-multiple heading-level="4"'));
    expect(root.firstElementChild).toMatchSnapshot();
  });
});

describe('opening and closing', () => {
  it('opens on click and closes the other items', async () => {
    await mount(three());
    await userEvent.click(button('b'));
    expect(openIds()).toEqual(['b']);
    await userEvent.click(button('b'));
    expect(openIds()).toEqual([]);
  });

  it('keeps several items open with is-multiple', async () => {
    await mount(three('is-multiple'));
    await userEvent.click(button('c'));
    expect(openIds()).toEqual(['a', 'c']);
  });

  it('keeps only the first open item when is-multiple is turned off', async () => {
    await mount(three('is-multiple'));
    item('c').isOpen = true;
    root.querySelector('zwe-accordion')!.isMultiple = false;
    await settle();
    expect(openIds()).toEqual(['a']);
  });

  it('applies the rule to items opened from code', async () => {
    await mount(three());
    item('c').isOpen = true;
    await settle();
    expect(openIds()).toEqual(['c']);
  });

  it('does not let a nested accordion close its parent item', async () => {
    await mount(`
      <zwe-accordion>
        <zwe-accordion-item id="a" heading="Outer" is-open>
          <zwe-accordion><zwe-accordion-item id="inner" heading="Inner">Text</zwe-accordion-item></zwe-accordion>
        </zwe-accordion-item>
      </zwe-accordion>`);
    await userEvent.click(button('inner'));
    expect(openIds()).toEqual(['a', 'inner']);
  });

  it('fires zweToggle once per change', async () => {
    await mount(three());
    const log = vi.fn();
    root.addEventListener('zweToggle', e =>
      log((e.target as Item).id, (e as CustomEvent).detail.isOpen),
    );
    await userEvent.click(button('b'));
    await settle();
    expect(log.mock.calls.sort()).toEqual([
      ['a', false],
      ['b', true],
    ]);
  });
});

describe('keyboard', () => {
  it('moves between headings with arrows, Home and End, skipping disabled items', async () => {
    await mount(three());
    item('b').isDisabled = true;
    await settle();
    const focused = () => document.activeElement?.id;
    button('a').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('c');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('a');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('c');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('a');
  });

  it('opens with Enter and Space', async () => {
    await mount(three());
    button('b').focus();
    await userEvent.keyboard('{Enter}');
    expect(openIds()).toEqual(['b']);
    await userEvent.keyboard(' ');
    expect(openIds()).toEqual([]);
  });

  it('leaves arrow keys alone inside a panel', async () => {
    await mount(three());
    item('b').isOpen = true;
    await settle();
    root.querySelector<HTMLElement>('#field')!.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.id).toBe('field');
  });
});

describe('accessibility', () => {
  it('uses the heading level of the accordion, also for items added later', async () => {
    await mount(three('heading-level="4"'));
    root.firstElementChild!.insertAdjacentHTML(
      'beforeend',
      '<zwe-accordion-item id="d" heading="Fourth"></zwe-accordion-item>',
    );
    await settle();
    expect(item('a').shadowRoot!.querySelector('h4')).not.toBeNull();
    expect(item('d').shadowRoot!.querySelector('h4')).not.toBeNull();
  });
});
