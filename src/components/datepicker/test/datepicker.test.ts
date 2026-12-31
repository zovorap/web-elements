import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/calendar/calendar';
import '@components/datepicker/datepicker';
import '@components/dialog/dialog';
import '@components/icon/icon';
import '@components/popover/popover';
import { formService } from '@services/form.service';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 60));

async function mount(html: string, set: object = {}) {
  root.innerHTML = html;
  const field = root.querySelector('zwe-datepicker')!;
  Object.assign(field, set);
  await settle();
  const form = root.querySelector('form')!;
  const log: [string, string][] = [];

  for (const type of ['zweInput', 'zweChange']) {
    field.addEventListener(type, event =>
      log.push([type, (event as CustomEvent).detail.value]),
    );
  }

  const find = (selector: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(selector)!;
  const calendar = () => field.shadowRoot!.querySelector('zwe-calendar')!;

  return {
    field,
    form,
    log,
    find,
    calendar,
    input: find('input') as HTMLInputElement,
    toggle: find('.toggle'),
    popup: find('.popup'),
    changes: () =>
      log.filter(([type]) => type === 'zweChange').map(([, value]) => value),
    isShown: () => find('.popup').matches(':popover-open'),
    error: () => find('.errors').textContent,
    cell: (label: string) =>
      calendar().shadowRoot!.querySelector<HTMLElement>(
        `.cell[aria-label*="${label}"]`,
      )!,
    focusedDay: () =>
      calendar().shadowRoot!.activeElement?.getAttribute('aria-label'),
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '', set: object = {}) =>
  mount(
    `<form><zwe-datepicker name="x" label="Day" ${attributes} locale="en-US"></zwe-datepicker><button>Send</button></form>`,
    set,
  );

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settle();
}

async function click(target: HTMLElement) {
  await userEvent.click(target);
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 12), toFake: ['Date'] });
  document.body.append(root);
});

afterEach(() => {
  root.remove();
  vi.useRealTimers();
});

describe('markup', () => {
  it.each([
    ['empty', '', false],
    ['open', 'value="2026-12-31"', true],
    [
      'filled in, required and with a clear button',
      'value="2026-12-31" has-clear-button is-required variant="filled"',
      false,
    ],
    ['a range', 'is-range value="2026-12-24/2026-12-31"', false],
    ['readonly', 'is-readonly value="2026-12-31"', false],
    ['disabled, with an error', 'is-disabled errors="Too late"', false],
  ])('matches the snapshot: %s', async (_name, attributes, isOpen) => {
    const { field, toggle, popup } = await inForm(attributes);

    if (isOpen) {
      toggle.click();
      await settle();
      // Depends on the size of the window.
      popup.removeAttribute('style');
    }

    expect(field).toMatchSnapshot();
  });
});

describe('typing', () => {
  it('takes a date in the order of the language', async () => {
    const { field, input, log, sent } = await inForm('locale="en-GB"');
    expect(input.placeholder).toBe('dd/mm/yyyy');
    field.focus();
    await press('1/2/2027');
    expect(field.value).toBe('2027-02-01');
    await press('{Tab}');
    expect(input.value).toBe('01/02/2027');
    expect(log).toEqual([
      ['zweInput', '2027-02-01'],
      ['zweChange', '2027-02-01'],
    ]);
    expect(sent()).toEqual([['x', '2027-02-01']]);
  });

  it.each([
    ['only digits', '12312026'],
    ['its own separators', '12/31/2026'],
    ['other separators', '12-31-2026'],
  ])('adds separators: %s', async (_name, keys) => {
    const { field, input } = await inForm();
    field.focus();
    await press(keys);
    expect(field.value).toBe('2026-12-31');
    await press('{Tab}');
    expect(input.value).toBe('12/31/2026');
  });

  it('can take a separator away again', async () => {
    const { field, input } = await inForm();
    field.focus();
    await press('12');
    expect(input.value).toBe('12/');
    await press('{Backspace}{Backspace}');
    expect(input.value).toBe('1');
  });

  it('completes a short year only at the end', async () => {
    const { field, changes } = await inForm();
    field.focus();
    await press('1/5/27');
    expect(field.value).toBe('');
    await press('{Tab}');
    expect(field.value).toBe('2027-01-05');
    expect(changes()).toEqual(['2027-01-05']);
  });

  it('keeps a date that does not exist, with an error', async () => {
    const { field, form, input, error, changes } =
      await inForm('value="2026-01-01"');
    await userEvent.fill(input, '02/30/2026');
    await settle();
    expect(error()).toBe('');
    expect(form.checkValidity()).toBe(false);
    await press('{Tab}{Tab}');
    expect(input.value).toBe('02/30/2026');
    expect(field.value).toBe('');
    expect(changes()).toEqual(['']);
    expect(error()).toBe('Enter an existing date, as mm/dd/yyyy.');
    await userEvent.fill(input, '02/28/2026');
    await settle();
    expect(error()).toBe('');
    expect(form.checkValidity()).toBe(true);
  });

  it('takes two dates for a range', async () => {
    const { field, input } = await inForm('is-range');
    expect(input.placeholder).toBe('mm/dd/yyyy – mm/dd/yyyy');
    field.focus();
    await press('1224202612312026');
    expect(input.value).toBe('12/24/2026 – 12/31/2026');
    expect(field.value).toBe('2026-12-24/2026-12-31');
  });

  it('changes nothing without a change', async () => {
    const { field, log } = await inForm('value="2026-12-31"');
    field.focus();
    await press('{Tab}');
    expect(log).toEqual([]);
  });

  it('can be emptied', async () => {
    const { field, input, find, changes, isShown } = await inForm(
      'value="2026-12-31" has-clear-button',
    );
    await click(find('.clear'));
    expect(field.value).toBe('');
    expect(input.value).toBe('');
    expect(changes()).toEqual(['']);
    expect(isShown()).toBe(false);
  });
});

describe('values from code', () => {
  it('shows them without events', async () => {
    const { field, input, log } = await inForm();
    field.value = '2024-02-29';
    await settle();
    expect(input.value).toBe('02/29/2024');
    field.locale = 'de';
    await settle();
    expect(input.value).toBe('29.02.2024');
    field.value = undefined as unknown as string;
    await settle();
    expect(input.value).toBe('');
    expect(log).toEqual([]);
  });

  it('shows something else as an error', async () => {
    const { field, form, input } = await inForm('value="2026-02-30"');
    expect(field.value).toBe('');
    expect(input.value).toBe('2026-02-30');
    expect(form.checkValidity()).toBe(false);
  });
});

describe('calendar', () => {
  it('opens with the button at the value, and chooses a day', async () => {
    const { field, input, toggle, isShown, focusedDay, cell, changes } =
      await inForm('value="2026-12-15"');
    await click(toggle);
    expect(isShown()).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(focusedDay()).toContain('December 15');
    await click(cell('December 24'));
    expect(isShown()).toBe(false);
    expect(input.value).toBe('12/24/2026');
    expect(changes()).toEqual(['2026-12-24']);
    expect(field.shadowRoot!.activeElement).toBe(toggle);
  });

  it('works with the keyboard only', async () => {
    const { field, input, form, isShown, changes } = await inForm();
    const onSubmit = vi.fn(event => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    field.focus();
    await press('{ArrowDown}');
    expect(isShown()).toBe(true);
    await press('{ArrowRight}');
    await press('{Enter}');
    expect(isShown()).toBe(false);
    expect(changes()).toEqual(['2026-12-31']);
    expect(field.shadowRoot!.activeElement).toBe(input);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('closes when people choose the same day', async () => {
    const { toggle, isShown, changes } = await inForm('value="2026-12-15"');
    await click(toggle);
    expect(isShown()).toBe(true);
    await press('{Enter}');
    expect(isShown()).toBe(false);
    expect(changes()).toEqual([]);
  });

  it('closes with the button, Escape, Tab and a click outside', async () => {
    const { toggle, isShown } = await inForm('value="2026-12-15"');
    await click(toggle);
    expect(isShown()).toBe(true);
    await click(toggle);
    expect(isShown()).toBe(false);
    await click(toggle);
    await press('{Escape}');
    expect(isShown()).toBe(false);
    await click(toggle);
    expect(isShown()).toBe(true);
    await press('{Tab}');
    expect(isShown()).toBe(false);
    expect(document.activeElement).toBe(root.querySelector('form > button'));
    await click(toggle);
    expect(isShown()).toBe(true);
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    );
    await settle();
    expect(isShown()).toBe(false);
  });

  it('stays open while people choose a month', async () => {
    const { toggle, calendar, isShown, cell } =
      await inForm('value="2026-12-15"');
    await click(toggle);
    await click(calendar().shadowRoot!.querySelector('[part="month"]')!);
    expect(isShown()).toBe(true);
    await press('{Escape}');
    expect(isShown()).toBe(true);
    await click(calendar().shadowRoot!.querySelector('[part="year"]')!);
    await click(cell('2030'));
    expect(isShown()).toBe(true);
  });

  it('chooses a range and closes after the second day', async () => {
    const { toggle, input, isShown, cell } = await inForm('is-range');
    await click(toggle);
    await click(cell('December 24'));
    expect(isShown()).toBe(true);
    await click(cell('December 28'));
    expect(isShown()).toBe(false);
    expect(input.value).toBe('12/24/2026 – 12/28/2026');
  });

  it.each(['is-disabled', 'is-readonly'])('stays closed: %s', async name => {
    const { field, find, isShown } = await inForm(name);
    find('.toggle')?.click();
    field.focus();
    await press('{ArrowDown}');
    expect(isShown()).toBe(false);
  });

  it('closes only itself in a dialog, and is not cut off', async () => {
    const { toggle, isShown, popup, field } = await mount(
      '<zwe-dialog heading="Trip" is-open><zwe-datepicker label="Day" locale="en-US" value="2026-12-15"></zwe-datepicker></zwe-dialog>',
    );
    await new Promise(resolve => setTimeout(resolve, 300));
    await click(toggle);
    expect(isShown()).toBe(true);
    const { left, top, right, bottom } = popup.getBoundingClientRect();

    for (const [x, y] of [
      [left + 3, top + 3],
      [right - 3, bottom - 3],
    ]) {
      expect(field.shadowRoot!.elementFromPoint(x, y)).toBe(popup);
    }

    await press('{Escape}');
    expect(isShown()).toBe(false);
    expect(root.querySelector('zwe-dialog')!.isOpen).toBe(true);
  });

  it('closes only itself in a popover', async () => {
    const { toggle, isShown, cell, field } = await mount(
      '<zwe-popover heading="Trip"><button slot="trigger">Open</button><zwe-datepicker label="Day" locale="en-US" value="2026-12-15"></zwe-datepicker></zwe-popover>',
    );
    await click(root.querySelector('button')!);
    await click(toggle);
    await click(cell('December 24'));
    expect(field.value).toBe('2026-12-24');
    await click(toggle);
    await press('{Escape}');
    expect(isShown()).toBe(false);
    expect(root.querySelector('zwe-popover')!.isOpen).toBe(true);
  });

  it.each([
    [320, 568],
    [667, 320],
  ])('fits in a window of %i by %i', async (width, height) => {
    const { innerWidth, innerHeight } = window;
    await page.viewport(width, height);
    const { toggle, popup } = await inForm('value="2026-12-15"');
    root.style.paddingTop = `${height / 2 - 40}px`;
    await settle();
    await click(toggle);
    const box = popup.getBoundingClientRect();
    expect(box.width).toBeGreaterThan(200);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(width);
    expect(box.bottom).toBeLessThanOrEqual(height);
    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
    root.style.paddingTop = '';
    await page.viewport(innerWidth, innerHeight);
  });
});

describe('opening from the text', () => {
  it('opens with a click, and lets people go on typing', async () => {
    const { field, form, input, calendar, isShown, changes } = await inForm();
    form.addEventListener('submit', event => event.preventDefault());
    await click(input);
    expect(isShown()).toBe(true);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(field.shadowRoot!.activeElement).toBe(input);
    await press('02152024');
    expect(isShown()).toBe(true);
    const title = () =>
      calendar().shadowRoot!.querySelector('.status')!.textContent;
    expect(title()).toBe('February 2024');
    // The month stays while the date is not complete.
    await press('{Backspace}');
    expect(title()).toBe('February 2024');
    await press('5');
    await press('{Enter}');
    expect(isShown()).toBe(false);
    expect(changes()).toEqual(['2025-02-15']);
  });

  it('opens with Tab, and the next one goes on', async () => {
    const { field, input, toggle, isShown } = await mount(
      '<button>First</button><zwe-datepicker label="Day"></zwe-datepicker><button>Last</button>',
    );
    root.querySelector('button')!.focus();
    await press('{Tab}');
    expect(field.shadowRoot!.activeElement).toBe(input);
    expect(isShown()).toBe(true);
    await press('{Tab}');
    expect(field.shadowRoot!.activeElement).toBe(toggle);
    expect(isShown()).toBe(false);
    await press('{Tab}');
    expect(document.activeElement!.textContent).toBe('Last');
  });

  it('goes into the calendar with the arrow down', async () => {
    const { input, focusedDay } = await inForm('value="2026-12-15"');
    await click(input);
    await press('{ArrowDown}');
    expect(focusedDay()).toContain('December 15');
  });

  it('stays closed after choosing or Escape, until the next click', async () => {
    const { field, input, cell, isShown } = await inForm();
    await click(input);
    await click(cell('December 24'));
    expect(input.value).toBe('12/24/2026');
    expect(field.shadowRoot!.activeElement).toBe(input);
    expect(isShown()).toBe(false);
    await click(input);
    expect(isShown()).toBe(true);
    await press('{Escape}');
    expect(isShown()).toBe(false);
    expect(field.shadowRoot!.activeElement).toBe(input);
  });

  it('opens with a click on the label', async () => {
    const { find, isShown } = await inForm();
    await click(find('.label'));
    expect(isShown()).toBe(true);
  });

  it('stays closed when code moves the focus', async () => {
    const { field, form, isShown } = await inForm('is-required');
    field.focus();
    await settle();
    expect(isShown()).toBe(false);
    form.addEventListener('submit', event => event.preventDefault());
    await click(form.querySelector('button')!);
    expect(document.activeElement).toBe(field);
    expect(isShown()).toBe(false);
  });

  it.each(['.control', '.label'])(
    'stays closed with a finger on %s',
    async selector => {
      const { find, input, isShown } = await inForm();
      const target = find(selector);
      target.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          composed: true,
          pointerType: 'touch',
        }),
      );
      input.focus();
      // Safari on an iPhone calls every click a click of a mouse.
      target.dispatchEvent(
        new PointerEvent('click', { bubbles: true, pointerType: 'mouse' }),
      );
      await settle();
      expect(isShown()).toBe(false);
    },
  );

  it('opens with a mouse after a finger', async () => {
    const { input, isShown } = await inForm();
    input.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        pointerType: 'touch',
      }),
    );
    await click(input);
    expect(isShown()).toBe(true);
  });

  it('can be turned off', async () => {
    const { input, toggle, isShown, focusedDay } = await inForm(
      'should-stay-closed-on-focus',
    );
    await click(input);
    expect(isShown()).toBe(false);
    root.querySelector('form')!.prepend(document.createElement('button'));
    root.querySelector('button')!.focus();
    await press('{Tab}');
    expect(isShown()).toBe(false);
    await press('{ArrowDown}');
    expect(focusedDay()).toContain('December 30');
    await press('{Escape}');
    await click(toggle);
    expect(isShown()).toBe(true);
  });
});

describe('form', () => {
  it('shows what is wrong after people send it', async () => {
    const { form, error, field } = await inForm('is-required');
    const onSubmit = vi.fn(event => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    await click(form.querySelector('button')!);
    expect(error()).toBe('This field is required.');
    expect(document.activeElement).toBe(field);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ['min="2027-01-01"', 'Choose 01/01/2027 or later.'],
    ['max="2026-12-01"', 'Choose 12/01/2026 or earlier.'],
    ['disabled-dates="2026-12-31"', 'This date is not available.'],
  ])('checks %s', async (attribute, text) => {
    const { field, form, error } = await inForm(attribute);
    field.focus();
    await press('12312026');
    await press('{Tab}{Tab}');
    expect(field.value).toBe('2026-12-31');
    expect(error()).toBe(text);
    expect(form.checkValidity()).toBe(false);
  });

  it('uses other texts for errors', async () => {
    const { field, error } = await inForm('', {
      errorMessages: { date: 'Zo: {format}' },
    });
    field.focus();
    await press('5');
    await press('{Tab}{Tab}');
    expect(error()).toBe('Zo: mm/dd/yyyy');
  });

  it('sends it with Enter, with the date that was typed', async () => {
    const { field, form } = await inForm();
    const values: unknown[] = [];
    form.addEventListener('submit', event => {
      event.preventDefault();
      values.push(new FormData(form).get('x'));
    });
    field.focus();
    await press('1/5/27{Enter}');
    expect(values).toEqual(['2027-01-05']);
  });

  it('resets, also a text that is not a date', async () => {
    const { form, field, input, error } = await inForm('value="2026-12-15"');
    await userEvent.fill(input, '99');
    await press('{Tab}{Tab}');
    expect(error()).not.toBe('');
    form.reset();
    await settle();
    expect(field.value).toBe('2026-12-15');
    expect(input.value).toBe('12/15/2026');
    expect(error()).toBe('');

    field.value = '';
    await settle();
    const empty = await inForm();
    await userEvent.fill(empty.input, '99');
    empty.form.reset();
    await settle();
    expect(empty.input.value).toBe('');
    expect(empty.form.checkValidity()).toBe(true);
  });

  it('leaves out a disabled field, and sends a readonly one', async () => {
    const { field, sent } = await inForm('value="2026-12-15" is-readonly');
    expect(sent()).toEqual([['x', '2026-12-15']]);
    field.isDisabled = true;
    await settle();
    expect(sent()).toEqual([]);
  });

  it('follows the look of all fields', async () => {
    const { find } = await inForm();
    formService.configure({ fieldVariant: 'underlined' });
    await settle();
    expect(find('.box').className).toContain('--underlined');
    formService.configure({ fieldVariant: 'outlined' });
  });
});

describe('tab order', () => {
  it('stops at the text and at the button', async () => {
    const { field, input, toggle } = await inForm();
    field.focus();
    expect(field.shadowRoot!.activeElement).toBe(input);
    await press('{Tab}');
    expect(field.shadowRoot!.activeElement).toBe(toggle);
  });

  it('can be skipped', async () => {
    const { field } = await mount(
      '<button>First</button><zwe-datepicker tabindex="-1" label="Day"></zwe-datepicker><button>Last</button>',
    );
    root.querySelector('button')!.focus();
    await press('{Tab}');
    expect(document.activeElement).not.toBe(field);
    expect(document.activeElement!.textContent).toBe('Last');
  });
});
