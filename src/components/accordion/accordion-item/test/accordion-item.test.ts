import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/accordion/accordion-item/accordion-item';
import '@components/icon/icon';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const item = root.querySelector('zwe-accordion-item')!;

  return {
    item,
    button: item.shadowRoot!.querySelector('button')!,
    panel: item.shadowRoot!.querySelector<HTMLElement>('#panel')!,
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['closed', '<zwe-accordion-item heading="Title">Text</zwe-accordion-item>'],
    [
      'open',
      '<zwe-accordion-item heading="Title" is-open>Text</zwe-accordion-item>',
    ],
    [
      'disabled',
      '<zwe-accordion-item heading="Title" is-disabled>Text</zwe-accordion-item>',
    ],
    [
      'heading slot',
      '<zwe-accordion-item><b slot="heading">Title</b>Text</zwe-accordion-item>',
    ],
    [
      'heading level 2',
      '<zwe-accordion-item heading="Title" heading-level="2">Text</zwe-accordion-item>',
    ],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { item } = await mount(html);
    expect(item).toMatchSnapshot();
  });
});

describe('behavior', () => {
  it('opens and closes on click without a parent accordion', async () => {
    const { item, button } = await mount(
      '<zwe-accordion-item heading="Title">Text</zwe-accordion-item>',
    );
    await userEvent.click(button);
    expect(item.isOpen).toBe(true);
    await userEvent.click(button);
    expect(item.isOpen).toBe(false);
  });

  it('ignores clicks while disabled', async () => {
    const { item, button } = await mount(
      '<zwe-accordion-item heading="Title" is-disabled>Text</zwe-accordion-item>',
    );
    button.click();
    expect(item.isOpen).toBe(false);
  });

  it('hides closed content and exposes the state', async () => {
    const { item, button, panel } = await mount(
      '<zwe-accordion-item heading="Title">Text</zwe-accordion-item>',
    );
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(getComputedStyle(panel).visibility).toBe('hidden');
    expect(panel.offsetHeight).toBe(0);
    item.isOpen = true;
    await settle();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(getComputedStyle(panel).visibility).toBe('visible');
  });
});
