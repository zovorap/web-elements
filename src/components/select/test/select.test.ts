import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/select/select';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

const OPTIONS = `
  <option value="nl">Netherlands</option>
  <option value="no">Norway</option>
  <option value="be" disabled>Belgium</option>
  <option value="ca">Canada</option>`;

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const field = root.querySelector('zwe-select')!;
  const form = root.querySelector('form')!;
  const log: string[] = [];
  field.addEventListener('zweChange', event => log.push(event.detail.value));

  const find = (selector: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(selector)!;

  return {
    field,
    form,
    log,
    find,
    control: find('#control'),
    isShown: () => find('#menu').matches(':popover-open'),
    active: () => find('.option.--active')?.textContent,
    labels: () =>
      [...field.shadowRoot!.querySelectorAll('.option')].map(
        option => option.textContent,
      ),
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '', options = OPTIONS) =>
  mount(
    `<form><zwe-select name="x" label="Country" ${attributes}>${options}</zwe-select></form>`,
  );

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['closed', '', false],
    ['selected, with a clear button', 'value="no" has-clear-button', false],
    ['open', 'value="no"', true],
    ['open with a filter', 'has-filter', true],
    ['disabled and required', 'is-disabled is-required', false],
    ['with an error', 'errors="Not there"', false],
  ])('matches the snapshot: %s', async (_name, attributes, isOpen) => {
    const { field, find } = await inForm(attributes);

    if (isOpen) {
      find('.box').click();
      await settle();
      // Depends on the size of the window.
      find('#menu').removeAttribute('style');
    }

    expect(field).toMatchSnapshot();
  });

  it('matches the snapshot: groups and a rich label', async () => {
    const { field, find } = await mount(
      '<zwe-select><b slot="label">Food</b><optgroup label="Fruit"><option>Apple</option></optgroup><optgroup label="Other" disabled><option>Bread</option></optgroup></zwe-select>',
    );

    find('.box').click();
    await settle();
    find('#menu').removeAttribute('style');
    expect(field).toMatchSnapshot();
  });
});

describe('mouse', () => {
  it('chooses an option and closes', async () => {
    const { field, find, control, log, isShown, sent } = await inForm();
    await userEvent.click(control);
    await settle();
    expect(isShown()).toBe(true);
    await userEvent.click(find('#option-1'));
    await settle();
    expect(isShown()).toBe(false);
    expect(field.value).toBe('no');
    expect(control.textContent).toBe('Norway');
    expect(log).toEqual(['no']);
    expect(sent()).toEqual([['x', 'no']]);
    expect(field.shadowRoot!.activeElement).toBe(control);
  });

  it('ignores a disabled option', async () => {
    const { find, control, log, isShown } = await inForm();
    await userEvent.click(control);
    await settle();
    find('#option-2').click();
    await settle();
    expect(isShown()).toBe(true);
    expect(log).toEqual([]);
  });

  it('closes with a second click, and with one next to it', async () => {
    const { control, isShown } = await inForm();
    await userEvent.click(control);
    await settle();
    await userEvent.click(control);
    await settle();
    expect(isShown()).toBe(false);
    await userEvent.click(control);
    await settle();
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    );
    expect(isShown()).toBe(false);
  });

  it('can be empty again', async () => {
    const { field, find, control, log, isShown } = await inForm(
      'value="no" has-clear-button',
    );
    await userEvent.click(find('.clear'));
    await settle();
    expect(field.value).toBe('');
    expect(control.textContent).toBe('Select');
    expect(log).toEqual(['']);
    expect(isShown()).toBe(false);
  });

  it('does not send the form with its buttons', async () => {
    const { form, find } = await inForm('value="no" has-clear-button');
    const onSubmit = vi.fn(event => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    await userEvent.click(find('.clear'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('keyboard', () => {
  it.each(['{ArrowDown}', '{ArrowUp}', '{Enter}', ' '])(
    'opens with "%s" at the selected option, without a change',
    async key => {
      const { field, log, isShown, active } = await inForm('value="no"');
      field.focus();
      await press(key);
      expect(isShown()).toBe(true);
      expect(active()).toBe('Norway');
      expect(log).toEqual([]);
    },
  );

  it('moves over disabled options and stops at the ends', async () => {
    const { field, active } = await inForm();
    field.focus();
    await press('{ArrowDown}');
    expect(active()).toBe('Netherlands');
    await press('{ArrowDown}{ArrowDown}');
    expect(active()).toBe('Canada');
    await press('{ArrowDown}');
    expect(active()).toBe('Canada');
    await press('{Home}');
    expect(active()).toBe('Netherlands');
    await press('{ArrowUp}');
    expect(active()).toBe('Netherlands');
    await press('{End}');
    expect(active()).toBe('Canada');
  });

  it('points screen readers to the active option', async () => {
    const { field, control } = await inForm();
    field.focus();
    await press('{ArrowDown}{ArrowDown}');
    expect(control.getAttribute('aria-activedescendant')).toBe('option-1');
  });

  it('chooses once with Enter', async () => {
    const { field, form, log, isShown } = await inForm();
    const onSubmit = vi.fn(event => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    field.focus();
    await press('{ArrowDown}{Enter}');
    expect(isShown()).toBe(false);
    await press('{Enter}{Enter}');
    expect(log).toEqual(['nl']);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('finds an option by its first letters', async () => {
    const { field, active, log } = await inForm();
    field.focus();
    await press('n');
    expect(active()).toBe('Norway');
    await press('n');
    expect(active()).toBe('Netherlands');
    await new Promise(resolve => setTimeout(resolve, 550));
    await press('no');
    expect(active()).toBe('Norway');
    expect(log).toEqual([]);
  });

  it('closes with Escape, and keeps it from a dialog around it', async () => {
    const { field, isShown } = await inForm();
    const log = vi.fn();
    field.addEventListener('keydown', event => log(event.defaultPrevented));
    field.focus();
    await press('{ArrowDown}{Escape}');
    expect(isShown()).toBe(false);
    expect(log).toHaveBeenLastCalledWith(true);
    await press('{Escape}');
    expect(log).toHaveBeenLastCalledWith(false);
  });

  it('fades the clear button until hover, focus or an open menu', async () => {
    const { field, control, find } = await inForm(
      'value="no" has-clear-button has-filter',
    );
    const opacity = () => getComputedStyle(find('.clear')).opacity;
    await userEvent.unhover(field);
    expect(opacity()).toBe('0.3');
    expect(getComputedStyle(find('.arrow')).opacity).toBe('1');
    await userEvent.hover(control);
    expect(opacity()).toBe('1');
    await userEvent.unhover(field);
    field.focus();
    expect(opacity()).toBe('1');
    // The focus is in the filter now, which is not in the box.
    await press('{Enter}');
    expect(field.shadowRoot!.activeElement).toBe(find('#filter'));
    expect(opacity()).toBe('1');
  });

  it('empties the field with Delete if it has a clear button', async () => {
    const { field } = await inForm('value="no"');
    field.focus();
    await press('{Delete}');
    expect(field.value).toBe('no');
    field.hasClearButton = true;
    await press('{Delete}');
    expect(field.value).toBe('');
  });
});

describe('filter', () => {
  it('shows what fits, and chooses the first with Enter', async () => {
    const { field, find, labels, isShown } = await inForm('has-filter');
    field.focus();
    await press('{ArrowDown}');
    expect(field.shadowRoot!.activeElement).toBe(find('#filter'));
    await press('WAY');
    expect(labels()).toEqual(['Norway']);
    await press('{Enter}');
    expect(field.value).toBe('no');
    expect(isShown()).toBe(false);
    await press('{ArrowDown}');
    expect(labels().length).toBe(4);
  });

  it('starts with a letter that people type in the closed field', async () => {
    const { field, find, labels } = await inForm('has-filter');
    field.focus();
    await press('c');
    expect((find('#filter') as HTMLInputElement).value).toBe('c');
    expect(labels()).toEqual(['Canada']);
  });

  it('says when nothing fits', async () => {
    const { field, find, labels } = await inForm(
      'has-filter empty-label="Nothing"',
    );
    field.focus();
    await press('{ArrowDown}xyz');
    expect(labels()).toEqual([]);
    expect(find('.empty').textContent).toBe('Nothing');
    await press('{Enter}');
    expect(field.value).toBe('');
  });

  it.each([
    ['{Tab}', 'after'],
    ['{Shift>}{Tab}{/Shift}', 'before'],
  ])('leaves the field with %s', async (key, id) => {
    const { field, isShown } = await mount(
      `<input id="before"><zwe-select has-filter>${OPTIONS}</zwe-select><input id="after">`,
    );
    field.focus();
    await press('{ArrowDown}');
    await press(key);
    expect(isShown()).toBe(false);
    expect(document.activeElement?.id).toBe(id);
  });
});

describe('options', () => {
  it('come from code', async () => {
    const { field, find, labels } = await inForm('', '');
    field.options = [
      { value: '1' },
      { label: 'More', options: [{ value: '2', label: 'Two' }] },
    ];
    field.value = '2';
    await settle();
    expect(find('#control').textContent).toBe('Two');
    find('.box').click();
    await settle();
    expect(labels()).toEqual(['1', 'Two']);
    expect(find('.group-label').textContent).toBe('More');
  });

  it('start with the selected tag', async () => {
    const { field, form } = await inForm(
      '',
      '<option>a</option><option selected>b</option>',
    );
    expect(field.value).toBe('b');
    field.value = 'a';
    form.reset();
    expect(field.value).toBe('b');
  });

  it('can come later than the value', async () => {
    const { field, control, sent } = await inForm('value="z"', '');
    expect(sent()).toEqual([]);
    field.insertAdjacentHTML('beforeend', '<option value="z">Zed</option>');
    await settle();
    expect(control.textContent).toBe('Zed');
    expect(sent()).toEqual([['x', 'z']]);
    field.querySelector('option')!.firstChild!.nodeValue = 'Last';
    await settle();
    expect(control.textContent).toBe('Last');
  });

  it('are there when the page around them was hidden at first', async () => {
    const { find, labels } = await mount(
      `<div hidden><zwe-select>${OPTIONS}</zwe-select></div>`,
    );
    root.querySelector('div')!.hidden = false;
    find('.box').click();
    await settle();
    expect(labels().length).toBe(4);
  });

  it('leave out hidden tags', async () => {
    const { find, labels } = await inForm(
      '',
      '<option>a</option><option hidden>b</option><optgroup label="c" hidden><option>d</option></optgroup>',
    );
    find('.box').click();
    await settle();
    expect(labels()).toEqual(['a']);
  });

  it('do not fire for a change from code', async () => {
    const { field, log } = await inForm();
    field.value = 'no';
    await settle();
    expect(log).toEqual([]);
  });
});

describe('position', () => {
  const place = async (style: string) => {
    const result = await mount(
      `<div style="position: fixed; inline-size: 200px; ${style}"><zwe-select>${OPTIONS}</zwe-select></div>`,
    );
    result.find('.box').click();
    await settle();

    return {
      ...result,
      box: result.find('.box').getBoundingClientRect(),
      menu: result.find('#menu').getBoundingClientRect(),
    };
  };

  it('is below the field, and as wide', async () => {
    const { box, menu } = await place('top: 10px; left: 10px');
    expect(menu.top).toBeCloseTo(box.bottom + 4, 0);
    expect(menu.left).toBeCloseTo(box.left, 0);
    expect(menu.width).toBeCloseTo(box.width, 0);
  });

  it('is above the field at the bottom of the window', async () => {
    const { box, menu } = await place('bottom: 10px; left: 10px');
    expect(menu.bottom).toBeCloseTo(box.top - 4, 0);
  });

  it('is not cut off, and stays in the window', async () => {
    const { find, menu } = await place(
      'top: 10px; right: 0; block-size: 60px; overflow: hidden',
    );
    expect(menu.right).toBeLessThanOrEqual(window.innerWidth);
    const last = find('#option-3').getBoundingClientRect();
    expect(
      document.elementFromPoint(last.left + 20, last.top + 5)?.localName,
    ).toBe('zwe-select');
  });

  it('follows the field when the page scrolls', async () => {
    const { find } = await place('top: 10px; left: 10px');
    root.querySelector('div')!.style.top = '60px';
    window.dispatchEvent(new Event('scroll'));
    const box = find('.box').getBoundingClientRect();
    expect(find('#menu').getBoundingClientRect().top).toBeCloseTo(
      box.bottom + 4,
      0,
    );
  });
});

it('closes when another menu opens, when it is turned off or taken away', async () => {
  const { field, isShown } = await mount(
    `<zwe-select id="a">${OPTIONS}</zwe-select><zwe-select id="b">${OPTIONS}</zwe-select>`,
  );
  const open = async (id: string) => {
    root
      .querySelector(id)!
      .shadowRoot!.querySelector<HTMLElement>('.box')!
      .click();
    await settle();
  };
  await open('#a');
  await open('#b');
  expect(isShown()).toBe(false);
  await open('#a');
  field.isDisabled = true;
  await settle();
  expect(isShown()).toBe(false);
  field.isDisabled = false;
  await settle();
  await open('#a');
  field.remove();
  root.append(field);
  await settle();
  expect(isShown()).toBe(false);
  expect(field.shadowRoot!.querySelector('.option')).toBe(null);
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
      <zwe-select id="x" value="no" has-clear-button ${attributes}>${OPTIONS}</zwe-select>
      <input id="after">`);

    root.querySelector<HTMLElement>('#start')!.focus();

    for (const id of order) {
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe(id);
    }
  });
});

describe('form', () => {
  it.each([
    ['value="no"', [['x', 'no']]],
    ['value="be"', []],
    ['value="unknown"', []],
    ['value="no" is-disabled', []],
  ])('sends with %s: %j', async (attributes, entries) => {
    const { sent } = await inForm(attributes);
    expect(sent()).toEqual(entries);
  });

  it.each([
    ['', true],
    ['is-required', false],
    ['is-required value="no"', true],
    ['is-required value="unknown"', false],
    ['is-required is-disabled', true],
  ])('is valid with "%s": %s', async (attributes, isValid) => {
    const { form } = await inForm(attributes);
    expect(form.checkValidity()).toBe(isValid);
  });

  it('is off inside a disabled fieldset', async () => {
    const { find, isShown } = await mount(
      `<fieldset disabled><zwe-select>${OPTIONS}</zwe-select></fieldset>`,
    );
    find('.box').click();
    await settle();
    expect(isShown()).toBe(false);
    expect(find('#control').hasAttribute('tabindex')).toBe(false);
  });
});
