import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/checkbox/checkbox';
import '@components/icon/icon';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const checkbox = root.querySelector('zwe-checkbox')!;
  const form = root.querySelector('form')!;

  return {
    checkbox,
    form,
    input: checkbox.shadowRoot!.querySelector('input')!,
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '') =>
  mount(
    `<form><zwe-checkbox name="terms" label="I agree" ${attributes}></zwe-checkbox></form>`,
  );

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['unchecked', '<zwe-checkbox label="News"></zwe-checkbox>'],
    ['checked', '<zwe-checkbox label="News" is-checked></zwe-checkbox>'],
    [
      'label first',
      '<zwe-checkbox label="News" label-position="start"></zwe-checkbox>',
    ],
    [
      'indeterminate',
      '<zwe-checkbox label="News" is-indeterminate></zwe-checkbox>',
    ],
    [
      'disabled and required',
      '<zwe-checkbox label="News" is-disabled is-required></zwe-checkbox>',
    ],
    ['rich label', '<zwe-checkbox>News <small>daily</small></zwe-checkbox>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { checkbox } = await mount(html);
    expect(checkbox).toMatchSnapshot();
  });
});

describe('checking', () => {
  it('changes with a click on the label and with Space', async () => {
    const { checkbox, input } = await inForm();
    const log = vi.fn();
    checkbox.addEventListener('zweChange', e =>
      log((e as CustomEvent).detail.isChecked),
    );
    await userEvent.click(checkbox.shadowRoot!.querySelector('.label')!);
    expect(checkbox.isChecked).toBe(true);
    expect(input.checked).toBe(true);
    checkbox.focus();
    await userEvent.keyboard(' ');
    expect(checkbox.isChecked).toBe(false);
    expect(log.mock.calls).toEqual([[true], [false]]);
  });

  it('does not fire for a change from code', async () => {
    const { checkbox, input } = await inForm();
    const log = vi.fn();
    checkbox.addEventListener('zweChange', log);
    checkbox.isChecked = true;
    await settle();
    expect(input.checked).toBe(true);
    expect(log).not.toHaveBeenCalled();
  });

  it('lets code undo a click', async () => {
    const { checkbox, input } = await inForm();
    checkbox.addEventListener('zweChange', () => {
      checkbox.isChecked = false;
    });
    await userEvent.click(input);
    await settle();
    expect(input.checked).toBe(false);
  });

  it.each(['', 'is-disabled'])(
    'is not filled while indeterminate, also on an iPhone: %s',
    async attributes => {
      const { checkbox, input } = await inForm(
        `is-indeterminate ${attributes}`,
      );

      // Otherwise the background only starts to change here.
      input.style.transition = 'none';

      // The browser's own style there. Rules in a layer lose from all others, like the ones of the browser.
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(
        '@layer browser { input:indeterminate { background: rgb(0 0 0 / 80%); } }',
      );

      checkbox.shadowRoot!.adoptedStyleSheets.unshift(sheet);
      expect(getComputedStyle(input).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    },
  );

  it('ends the indeterminate state with a click', async () => {
    const { checkbox, input } = await inForm('is-indeterminate');
    expect(input.indeterminate).toBe(true);
    await userEvent.click(input);
    await settle();
    expect(input.indeterminate).toBe(false);
    expect(checkbox.shadowRoot!.querySelector('.--partial')).toBeNull();
    expect(checkbox.isIndeterminate).toBe(false);
    expect(checkbox.isChecked).toBe(true);
  });
});

describe('the empty space next to the label', () => {
  const mountWide = (attributes = '') =>
    mount(
      `<div style="inline-size: 400px"><zwe-checkbox label="News" style="inline-size: 100%" ${attributes}></zwe-checkbox></div>`,
    );

  it('does nothing on a click', async () => {
    const { checkbox } = await mountWide();
    await userEvent.click(checkbox, { position: { x: 250, y: 12 } });
    expect(checkbox.isChecked).toBe(false);
    await userEvent.click(checkbox, { position: { x: 50, y: 12 } });
    expect(checkbox.isChecked).toBe(true);
  });

  it('belongs to the row when the label comes first', async () => {
    const { checkbox, input } = await mountWide('label-position="start"');
    expect(input.getBoundingClientRect().right).toBeCloseTo(
      checkbox.getBoundingClientRect().right,
    );
    await userEvent.click(checkbox, { position: { x: 250, y: 12 } });
    expect(checkbox.isChecked).toBe(true);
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
      <zwe-checkbox id="x" ${attributes}></zwe-checkbox>
      <input id="after">`);

    root.querySelector<HTMLElement>('#start')!.focus();

    for (const id of order) {
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe(id);
    }
  });
});

describe('form', () => {
  it('sends its value while it is checked', async () => {
    const { checkbox, sent } = await inForm();
    expect(sent()).toEqual([]);
    checkbox.isChecked = true;
    expect(sent()).toEqual([['terms', 'on']]);
    checkbox.value = 'yes';
    expect(sent()).toEqual([['terms', 'yes']]);
    checkbox.isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it('already has the new value when the event fires', async () => {
    const { checkbox, input, sent } = await inForm();
    let entries: unknown;
    checkbox.addEventListener('zweChange', () => {
      entries = sent();
    });
    await userEvent.click(input);
    expect(entries).toEqual([['terms', 'on']]);
  });

  it('goes back to its first state on reset', async () => {
    const { checkbox, form } = await inForm('is-checked');
    checkbox.isChecked = false;
    form.reset();
    expect(checkbox.isChecked).toBe(true);
  });

  it('blocks the form while it is required and unchecked', async () => {
    const { checkbox, form } = await inForm('is-required');
    expect(form.checkValidity()).toBe(false);
    form.reportValidity();
    expect(document.activeElement).toBe(checkbox);
    checkbox.isDisabled = true;
    expect(form.checkValidity()).toBe(true);
    checkbox.isDisabled = false;
    checkbox.isChecked = true;
    expect(form.checkValidity()).toBe(true);
  });

  it('is off inside a disabled fieldset', async () => {
    const { input } = await mount(
      '<fieldset disabled><zwe-checkbox is-checked></zwe-checkbox></fieldset>',
    );
    expect(input.disabled).toBe(true);
    root.querySelector('fieldset')!.disabled = false;
    await settle();
    expect(input.disabled).toBe(false);
  });
});

describe('style', () => {
  it('can have the label on either side', async () => {
    const { checkbox, input } = await inForm();
    const left = (element: Element) => element.getBoundingClientRect().left;
    const label = checkbox.shadowRoot!.querySelector('.label')!;
    expect(left(label)).toBeGreaterThan(left(input));
    checkbox.labelPosition = 'start';
    await settle();
    expect(left(label)).toBeLessThan(left(input));
  });

  it('uses the accent color of the theme, or its own', async () => {
    const { checkbox, input } = await mount(
      '<div style="--zwe-color-accent: rgb(1, 2, 3); --zwe-duration: 0s"><zwe-checkbox is-checked></zwe-checkbox></div>',
    );
    expect(getComputedStyle(input).backgroundColor).toBe('rgb(1, 2, 3)');
    checkbox.style.setProperty('--zwe-checkbox-active-color', 'rgb(4, 5, 6)');
    checkbox.style.setProperty('--zwe-checkbox-size', '30px');
    expect(getComputedStyle(input).backgroundColor).toBe('rgb(4, 5, 6)');
    expect(input.offsetWidth).toBe(30);
  });
});
