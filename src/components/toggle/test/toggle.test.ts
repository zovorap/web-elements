import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/toggle/toggle';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const toggle = root.querySelector('zwe-toggle')!;
  const form = root.querySelector('form')!;

  return {
    toggle,
    form,
    input: toggle.shadowRoot!.querySelector('input')!,
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '') =>
  mount(
    `<form><zwe-toggle name="terms" label="I agree" ${attributes}></zwe-toggle></form>`,
  );

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['off', '<zwe-toggle label="News"></zwe-toggle>'],
    ['on', '<zwe-toggle label="News" is-checked></zwe-toggle>'],
    [
      'label first',
      '<zwe-toggle label="News" label-position="start"></zwe-toggle>',
    ],
    [
      'disabled and required',
      '<zwe-toggle label="News" is-disabled is-required></zwe-toggle>',
    ],
    ['small', '<zwe-toggle label="News" variant="small"></zwe-toggle>'],
    ['rich label', '<zwe-toggle>News <small>daily</small></zwe-toggle>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { toggle } = await mount(html);
    expect(toggle).toMatchSnapshot();
  });
});

describe('switching', () => {
  it('changes with a click on the label and with Space', async () => {
    const { toggle, input } = await inForm();
    const log = vi.fn();
    toggle.addEventListener('zweChange', e =>
      log((e as CustomEvent).detail.isChecked),
    );
    await userEvent.click(toggle.shadowRoot!.querySelector('.label')!);
    expect(toggle.isChecked).toBe(true);
    expect(input.checked).toBe(true);
    toggle.focus();
    await userEvent.keyboard(' ');
    expect(toggle.isChecked).toBe(false);
    expect(log.mock.calls).toEqual([[true], [false]]);
  });

  it('does not fire for a change from code', async () => {
    const { toggle, input } = await inForm();
    const log = vi.fn();
    toggle.addEventListener('zweChange', log);
    toggle.isChecked = true;
    await settle();
    expect(input.checked).toBe(true);
    expect(log).not.toHaveBeenCalled();
  });

  it('lets code undo a click', async () => {
    const { toggle, input } = await inForm();
    toggle.addEventListener('zweChange', () => {
      toggle.isChecked = false;
    });
    await userEvent.click(input);
    await settle();
    expect(input.checked).toBe(false);
  });
});

describe('the empty space next to the label', () => {
  const mountWide = (attributes = '') =>
    mount(
      `<div style="inline-size: 400px"><zwe-toggle label="News" style="inline-size: 100%" ${attributes}></zwe-toggle></div>`,
    );

  it('does nothing on a click', async () => {
    const { toggle } = await mountWide();
    await userEvent.click(toggle, { position: { x: 250, y: 12 } });
    expect(toggle.isChecked).toBe(false);
    await userEvent.click(toggle, { position: { x: 50, y: 12 } });
    expect(toggle.isChecked).toBe(true);
  });

  it('belongs to the row when the label comes first', async () => {
    const { toggle, input } = await mountWide('label-position="start"');
    expect(input.getBoundingClientRect().right).toBeCloseTo(
      toggle.getBoundingClientRect().right,
    );
    await userEvent.click(toggle, { position: { x: 250, y: 12 } });
    expect(toggle.isChecked).toBe(true);
  });
});

describe('tab order', () => {
  it.each([
    ['', ['before', 'x', 'after']],
    ['tabindex="0"', ['before', 'x', 'after']],
    ['tabindex="-1"', ['before', 'after']],
    ['tabindex="2"', ['x', 'before', 'after']],
  ])('follows the standard attribute: %s', async (attributes, order) => {
    await mount(`
      <input id="start" tabindex="1">
      <input id="before">
      <zwe-toggle id="x" ${attributes}></zwe-toggle>
      <input id="after">`);

    root.querySelector<HTMLElement>('#start')!.focus();

    for (const id of order) {
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe(id);
    }
  });
});

describe('form', () => {
  it('sends its value while it is on', async () => {
    const { toggle, sent } = await inForm();
    expect(sent()).toEqual([]);
    toggle.isChecked = true;
    expect(sent()).toEqual([['terms', 'on']]);
    toggle.value = 'yes';
    expect(sent()).toEqual([['terms', 'yes']]);
    toggle.isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it('already has the new value when the event fires', async () => {
    const { toggle, input, sent } = await inForm();
    let entries: unknown;
    toggle.addEventListener('zweChange', () => {
      entries = sent();
    });
    await userEvent.click(input);
    expect(entries).toEqual([['terms', 'on']]);
  });

  it('goes back to its first state on reset', async () => {
    const { toggle, form } = await inForm('is-checked');
    toggle.isChecked = false;
    form.reset();
    expect(toggle.isChecked).toBe(true);
  });

  it('blocks the form while it is required and off', async () => {
    const { toggle, form } = await inForm('is-required');
    expect(form.checkValidity()).toBe(false);
    form.reportValidity();
    expect(document.activeElement).toBe(toggle);
    toggle.isDisabled = true;
    expect(form.checkValidity()).toBe(true);
    toggle.isDisabled = false;
    toggle.isChecked = true;
    expect(form.checkValidity()).toBe(true);
  });

  it('is off inside a disabled fieldset', async () => {
    const { input } = await mount(
      '<fieldset disabled><zwe-toggle is-checked></zwe-toggle></fieldset>',
    );
    expect(input.disabled).toBe(true);
    root.querySelector('fieldset')!.disabled = false;
    await settle();
    expect(input.disabled).toBe(false);
  });
});

describe('style', () => {
  const left = (element: Element) => element.getBoundingClientRect().left;

  it('uses the accent color of the theme, or its own', async () => {
    const { toggle, input } = await mount(
      '<div style="--zwe-color-accent: rgb(1, 2, 3); --zwe-duration: 0s"><zwe-toggle is-checked></zwe-toggle></div>',
    );
    expect(getComputedStyle(input).backgroundColor).toBe('rgb(1, 2, 3)');
    toggle.style.setProperty('--zwe-toggle-active-color', 'rgb(4, 5, 6)');
    toggle.style.setProperty('--zwe-toggle-size', '30px');
    expect(getComputedStyle(input).backgroundColor).toBe('rgb(4, 5, 6)');
    expect(input.offsetHeight).toBe(30);
    expect(input.offsetWidth).toBe(54);
  });

  it.each([
    ['ltr', 6, 30],
    ['rtl', 30, 6],
  ])('moves the thumb to the end: %s', async (dir, off, on) => {
    const { toggle, input } = await mount(
      `<div dir="${dir}" style="--zwe-toggle-size: 30px; --zwe-duration: 0s"><zwe-toggle></zwe-toggle></div>`,
    );
    const thumb = toggle.shadowRoot!.querySelector('.thumb')!;
    expect(left(thumb) - left(input)).toBeCloseTo(off);
    toggle.isChecked = true;
    await settle();
    expect(left(thumb) - left(input)).toBeCloseTo(on);
  });

  it('has a smaller switch with the small variant, in the middle of the same label', async () => {
    const { toggle, input } = await mount(
      '<div style="font: 16px sans-serif"><zwe-toggle label="News"></zwe-toggle></div>',
    );
    const label = toggle.shadowRoot!.querySelector('.label')!;

    const middle = (element: Element) => {
      const { top, height } = element.getBoundingClientRect();

      return top + height / 2;
    };

    const { offsetHeight } = toggle;
    expect(input.offsetHeight).toBe(20);
    expect(input.offsetWidth).toBe(36);
    toggle.variant = 'small';
    await settle();
    expect(input.offsetHeight).toBe(16);
    expect(input.offsetWidth).toBe(29);
    expect(getComputedStyle(label).fontSize).toBe('16px');
    expect(toggle.offsetHeight).toBe(offsetHeight);
    expect(middle(input)).toBeCloseTo(middle(label), 0);
    toggle.style.setProperty('--zwe-toggle-size', '30px');
    expect(input.offsetHeight).toBe(30);
  });

  it('puts the label before or after the switch', async () => {
    const { toggle, input } = await mount(
      '<zwe-toggle label="News"></zwe-toggle>',
    );
    const label = toggle.shadowRoot!.querySelector('.label')!;
    expect(left(label)).toBeGreaterThan(left(input));
    toggle.labelPosition = 'start';
    await settle();
    expect(left(label)).toBeLessThan(left(input));
  });
});
