import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/input/input';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const field = root.querySelector('zwe-input')!;
  const form = root.querySelector('form')!;
  const log: [string, string][] = [];

  for (const type of ['zweInput', 'zweChange', 'zweComplete']) {
    field.addEventListener(type, event =>
      log.push([type, (event as CustomEvent).detail.value]),
    );
  }

  return {
    field,
    form,
    log,
    input: field.shadowRoot!.querySelector('input')!,
    find: (selector: string) =>
      field.shadowRoot!.querySelector<HTMLElement>(selector)!,
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '') =>
  mount(
    `<form><zwe-input name="x" label="Name" ${attributes}></zwe-input></form>`,
  );

const type = async (field: HTMLElement, text: string) => {
  field.focus();
  await settle();
  await userEvent.keyboard(text);
};

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['plain', '<zwe-input label="Name"></zwe-input>'],
    ['no label', '<zwe-input placeholder="Name"></zwe-input>'],
    ['rich label', '<zwe-input>Name <small>first</small></zwe-input>'],
    [
      'icon and clear button',
      '<zwe-input type="search" icon="search" value="a" has-clear-button></zwe-input>',
    ],
    [
      'icon at the end',
      '<zwe-input icon="mail" icon-position="end"></zwe-input>',
    ],
    [
      'currency',
      '<zwe-input type="number" currency="EUR" value="5"></zwe-input>',
    ],
    [
      'step and clear buttons',
      '<zwe-input type="number" value="5" min="0" max="10" has-clear-button></zwe-input>',
    ],
    [
      'too long, with a counter',
      '<zwe-input value="abcd" max-length="3" has-counter></zwe-input>',
    ],
    [
      'disabled and required',
      '<zwe-input is-disabled is-required label="Name"></zwe-input>',
    ],
    ['read-only', '<zwe-input is-readonly value="a"></zwe-input>'],
    ['with an error', '<zwe-input errors="Already taken"></zwe-input>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { field } = await mount(html);
    expect(field).toMatchSnapshot();
  });
});

describe('typing', () => {
  it('tells about every change, and about the result once', async () => {
    const { field, log, sent } = await inForm();
    await type(field, 'ab');
    expect(field.value).toBe('ab');
    expect(sent()).toEqual([['x', 'ab']]);
    await userEvent.tab();
    expect(log).toEqual([
      ['zweInput', 'a'],
      ['zweInput', 'ab'],
      ['zweChange', 'ab'],
    ]);
  });

  it('does not fire for a change from code', async () => {
    const { field, input, log } = await inForm();
    field.value = 'code';
    await settle();
    expect(input.value).toBe('code');
    field.focus();
    await userEvent.tab();
    expect(log).toEqual([]);
  });

  it('lets code change what is typed', async () => {
    const { field, input } = await inForm();
    field.addEventListener('zweInput', () => {
      field.value = field.value.toUpperCase();
    });
    await type(field, 'ab');
    expect(input.value).toBe('AB');
    field.addEventListener('zweInput', () => {
      field.value = 'AB';
    });
    await type(field, 'c');
    await settle();
    expect(input.value).toBe('AB');
  });

  it('treats a missing value as empty', async () => {
    const { field, input } = await inForm('value="a"');
    (field as { value?: string }).value = undefined;
    await settle();
    expect(input.value).toBe('');
    expect(field.value).toBe('');
  });

  it('passes on the focus events of the browser', async () => {
    const { field } = await inForm('has-clear-button value="a"');
    const log = vi.fn();
    field.addEventListener('focus', () => log('focus'));
    field.addEventListener('blur', () => log('blur'));
    field.focus();
    await userEvent.tab();
    expect(log.mock.calls).toEqual([['focus'], ['blur']]);
  });

  it('can be empty again with one click', async () => {
    const { field, input, find, log } = await inForm(
      'has-clear-button value="a"',
    );
    await userEvent.click(find('.clear'));
    await settle();
    expect(field.value).toBe('');
    expect(input.value).toBe('');
    expect(field.shadowRoot!.activeElement).toBe(input);
    expect(find('.clear')).toBe(null);
    expect(log).toEqual([
      ['zweInput', ''],
      ['zweChange', ''],
    ]);
  });

  it('fades the clear button until hover or focus', async () => {
    const { field, find } = await inForm('has-clear-button value="a"');
    const opacity = () => getComputedStyle(find('.clear')).opacity;
    await userEvent.unhover(field);
    expect(opacity()).toBe('0.3');
    await userEvent.hover(field);
    expect(opacity()).toBe('1');
    await userEvent.unhover(field);
    field.focus();
    expect(opacity()).toBe('1');
  });

  it('gets the focus with the standard autofocus attribute', async () => {
    const { field } = await inForm('autofocus');
    expect(document.activeElement).toBe(field);
  });

  it('counts characters', async () => {
    const { field, find } = await inForm('has-counter max-length="3"');
    await type(field, 'abcd');
    await settle();
    expect(find('.counter').textContent).toBe('4 / 3');
    expect(find('.counter').className).toContain('--error');
  });
});

describe('number', () => {
  const number = (attributes = '') => inForm(`type="number" ${attributes}`);

  it('refuses everything else', async () => {
    const { field, input } = await number();
    await type(field, '-1x2..5e');
    expect(input.value).toBe('-12.5');
    expect(field.value).toBe('-12.5');
  });

  it('keeps the caret in its place after a refused character', async () => {
    const { field, input } = await number();
    await type(field, '123{ArrowLeft}{ArrowLeft}x4');
    expect(input.value).toBe('1423');
  });

  it('takes a comma for a dot', async () => {
    const { field } = await number();
    await type(field, '1,5');
    expect(field.value).toBe('1.5');
  });

  it('rounds and limits when people leave it', async () => {
    const { field, input, log } = await number('min="0" max="10"');
    await type(field, '2.345');
    await userEvent.tab();
    expect(input.value).toBe('2.35');
    log.length = 0;
    await type(field, '{Control>}a{/Control}12');
    await userEvent.tab();
    expect(field.value).toBe('10.00');
    expect(log).toEqual([
      ['zweInput', '1'],
      ['zweInput', '12'],
      ['zweInput', '10.00'],
      ['zweChange', '10.00'],
    ]);
    await type(field, '{Control>}a{/Control}-3');
    await userEvent.tab();
    expect(field.value).toBe('0.00');
  });

  it('stays empty without a digit', async () => {
    const { field, input, log } = await number();
    await type(field, '-');
    await userEvent.tab();
    expect(input.value).toBe('');
    expect(field.value).toBe('');
    expect(log).toEqual([]);
  });

  it('shows a value from code with its decimals', async () => {
    const { field, input } = await number('value="5" fraction-digits="1"');
    expect(input.value).toBe('5.0');
    field.value = 'nonsense';
    expect(input.value).toBe('');
  });

  it('has only the decimals that it needs with a highest number of them', async () => {
    const { field, input, log } = await number(
      'value="5.50" max-fraction-digits="2"',
    );
    expect(field.value).toBe('5.5');
    await userEvent.fill(input, '5.555');
    await userEvent.tab();
    expect(input.value).toBe('5.56');
    await userEvent.fill(input, '5.00');
    await userEvent.tab();
    expect(input.value).toBe('5');
    expect(log.filter(([name]) => name === 'zweChange')).toEqual([
      ['zweChange', '5.56'],
      ['zweChange', '5'],
    ]);
  });

  it('can have a lowest and a highest number of decimals', async () => {
    const { field, input } = await number(
      'value="5" currency="EUR" fraction-digits="2" max-fraction-digits="4"',
    );
    expect(input.value).toBe('5.00');
    field.value = '0.12345';
    expect(input.value).toBe('0.1235');
    field.maxFractionDigits = 3;
    expect(input.value).toBe('0.124');
    field.maxFractionDigits = undefined;
    expect(input.value).toBe('0.12');
  });

  it('goes to a limit with the decimals of the limit', async () => {
    const { input } = await number(
      'min="0.25" max="9.5" max-fraction-digits="2"',
    );
    await userEvent.fill(input, '12');
    await userEvent.tab();
    expect(input.value).toBe('9.5');
    await userEvent.fill(input, '0');
    await userEvent.tab();
    expect(input.value).toBe('0.25');
  });

  it.each([
    ['max="5.555"', '6', '5.55'],
    ['max="5.555"', '5.555', '5.55'],
    ['min="5.551"', '5', '5.56'],
    ['min="-5.555"', '-6', '-5.55'],
    ['max="-5.555"', '0', '-5.56'],
  ])(
    'stays inside a limit with more decimals: %s',
    async (limit, typed, result) => {
      for (const decimals of ['fraction-digits', 'max-fraction-digits']) {
        const { field, input, find } = await number(`${limit} ${decimals}="2"`);
        await userEvent.fill(input, typed);
        await userEvent.tab();
        await settle();
        expect(input.value).toBe(result);
        expect(find('.errors').textContent).toBe('');
        expect(field.matches(':invalid')).toBe(false);
      }
    },
  );

  it('asks phones for a keyboard that has all the keys', async () => {
    const { field, input } = await number();
    expect(input.inputMode).toBe('decimal');
    field.fractionDigits = 0;
    await settle();
    expect(input.inputMode).toBe('numeric');
    field.min = -5;
    await settle();
    expect(input.inputMode).toBe('');
  });
});

describe('steps', () => {
  const number = (attributes = '') =>
    inForm(`type="number" fraction-digits="0" ${attributes}`);

  /** What a finger or a pen does, which `userEvent` can't. */
  const press = (button: HTMLElement, name: string, pointerType = 'touch') =>
    button.dispatchEvent(
      new PointerEvent(name, { bubbles: true, button: 0, pointerType }),
    );

  it('follows the arrow keys, with the events of typing', async () => {
    const { field, input, log } = await number('value="5"');
    await type(field, '{ArrowUp}{ArrowUp}{ArrowDown}');
    expect(input.value).toBe('6');
    await userEvent.tab();
    expect(log).toEqual([
      ['zweInput', '6'],
      ['zweInput', '7'],
      ['zweInput', '6'],
      ['zweChange', '6'],
    ]);
  });

  it('goes on from what is typed', async () => {
    const { field } = await number('step="5"');
    await type(field, '7{ArrowUp}');
    expect(field.value).toBe('10');
  });

  it('shows the decimals of the step', async () => {
    const { field, input } = await inForm(
      'type="number" step="0.125" value="1"',
    );
    expect(input.value).toBe('1.000');
    await type(field, '{ArrowUp}');
    expect(input.value).toBe('1.125');
  });

  it('adds no zeros with a highest number of decimals', async () => {
    const { field, input } = await inForm(
      'type="number" step="0.25" value="0.5" max-fraction-digits="2"',
    );
    await type(field, '{ArrowUp}');
    expect(input.value).toBe('0.75');
    await type(field, '{ArrowUp}');
    expect(input.value).toBe('1');
  });

  it('is silent at a limit', async () => {
    const { field, log } = await number('value="10" max="10"');
    await type(field, '{ArrowUp}');
    expect(field.value).toBe('10');
    expect(log).toEqual([]);
  });

  it.each([
    ['read-only', 'type="number" value="5" is-readonly', '{ArrowUp}'],
    ['a text', 'value="5"', '{ArrowUp}'],
    ['a mask', 'type="number" mask="9" value="5"', '{ArrowUp}'],
    [
      'another key',
      'type="number" fraction-digits="0" value="5"',
      '{Shift>}{ArrowUp}{/Shift}',
    ],
  ])('leaves the arrow keys alone: %s', async (_name, attributes, keys) => {
    const { field, log } = await inForm(attributes);
    const onKey = vi.fn();
    field.addEventListener('keydown', event => onKey(event.defaultPrevented));
    await type(field, keys);
    expect(onKey).toHaveBeenLastCalledWith(false);
    expect(log).toEqual([]);
  });

  it('follows the buttons, and keeps the focus in the field', async () => {
    const { field, input, find, log } = await number('value="5"');
    await userEvent.click(find('[part="increase"]'));
    await userEvent.click(find('[part="increase"]'));
    await userEvent.click(find('[part="decrease"]'));
    expect(field.value).toBe('6');
    expect(field.shadowRoot!.activeElement).toBe(input);
    expect(log.map(([name]) => name)).not.toContain('zweChange');
    await userEvent.tab();
    expect(log.at(-1)).toEqual(['zweChange', '6']);
  });

  it('opens no keyboard on touch screens, and tells about the result right away', async () => {
    const { field, find, log } = await number('value="5"');
    const button = find('[part="increase"]');
    press(button, 'pointerdown');
    press(button, 'pointerup');
    button.click();
    expect(field.shadowRoot!.activeElement).toBe(null);
    expect(log).toEqual([
      ['zweInput', '6'],
      ['zweChange', '6'],
    ]);
  });

  it('goes on while people hold a button', async () => {
    const { field, find, log } = await number('value="0" max="3"');
    const button = find('[part="increase"]');
    press(button, 'pointerdown');
    await vi.waitFor(() => expect(field.value).toBe('3'), { timeout: 3000 });
    press(button, 'pointerup');
    button.click();
    expect(log).toEqual([
      ['zweInput', '1'],
      ['zweInput', '2'],
      ['zweInput', '3'],
      ['zweChange', '3'],
    ]);
    field.max = 100;
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(field.value).toBe('3');
  });

  it('stops when the field turns off while people hold a button', async () => {
    const { field, find } = await number('value="0"');
    press(find('[part="increase"]'), 'pointerdown');
    await vi.waitFor(() => expect(field.value).not.toBe('0'), {
      timeout: 3000,
    });
    field.isDisabled = true;
    const { value } = field;
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(field.value).toBe(value);
    expect(find('.steps')).toBe(null);
  });

  it('fades the buttons until hover or focus, without moving anything', async () => {
    const { field, input, find } = await number('value="5"');
    const opacity = () => getComputedStyle(find('.steps')).opacity;
    const size = () => [input.offsetWidth, find('.box').offsetHeight];
    await userEvent.unhover(field);
    const before = size();
    expect(opacity()).toBe('0.3');
    await userEvent.hover(field);
    expect(opacity()).toBe('1');
    await userEvent.unhover(field);
    field.focus();
    expect(opacity()).toBe('1');
    expect(size()).toEqual(before);
  });

  it.each([
    ['outlined', 1],
    ['underlined', 0],
    ['filled', 1],
  ])('has the buttons at the end of the field: %s', async (variant, border) => {
    const { find } = await number(
      `variant="${variant}" icon="user" icon-position="end"`,
    );
    const box = find('.box').getBoundingClientRect();
    const steps = find('.steps').getBoundingClientRect();
    const icon = find('.icon').getBoundingClientRect();
    expect(box.right - steps.right).toBeCloseTo(border);
    expect(icon.right).toBeLessThan(steps.left);
  });

  it('is as high as a text field, also with little space', async () => {
    const { field, find } = await number();
    const heights = () => {
      const height = find('.box').offsetHeight;
      field.type = field.type === 'number' ? 'text' : 'number';

      return height;
    };
    const normal = heights();
    await settle();
    expect(heights()).toBe(normal);
    field.style.setProperty('--zwe-space', '0rem');
    await settle();
    const dense = heights();
    await settle();
    expect(heights()).toBe(dense);
  });

  it.each([
    ['disabled', 'type="number" is-disabled'],
    ['read-only', 'type="number" is-readonly'],
    ['a text', ''],
    ['a mask', 'type="number" mask="99"'],
  ])('has no buttons: %s', async (_name, attributes) => {
    const { find } = await inForm(`${attributes}`);
    expect(find('.steps')).toBe(null);
  });
});

describe('mask', () => {
  const date = (attributes = '') =>
    inForm(`mask="99/99/9999" mask-placeholder="dd/mm/yyyy" ${attributes}`);

  it('fits what people type', async () => {
    const { field, input, log } = await date();
    expect(input.value).toBe('');
    field.focus();
    await settle();
    expect(input.value).toBe('dd/mm/yyyy');
    await userEvent.keyboard('31x12');
    expect(input.value).toBe('31/12/yyyy');
    expect(field.value).toBe('31/12');
    await userEvent.keyboard('2024');
    expect(field.value).toBe('31/12/2024');
    expect(log.at(-1)).toEqual(['zweComplete', '31/12/2024']);
    await userEvent.tab();
    expect(log.at(-1)).toEqual(['zweChange', '31/12/2024']);
    expect(log.filter(([name]) => name === 'zweComplete').length).toBe(1);
  });

  it('deletes over fixed characters', async () => {
    const { field, input } = await date();
    await type(field, '3112{Backspace}{Backspace}{Backspace}');
    expect(input.value).toBe('3d/mm/yyyy');
    await userEvent.keyboard('0');
    expect(input.value).toBe('30/mm/yyyy');
  });

  it('is empty when people leave it too early', async () => {
    const { field, input, log } = await date();
    await type(field, '31');
    await userEvent.tab();
    expect(input.value).toBe('');
    expect(field.value).toBe('');
    expect(log.at(-1)).toEqual(['zweInput', '']);
  });

  it('goes back with Escape', async () => {
    const { field, input } = await date('value="01/02/2003"');
    await type(field, '9');
    expect(input.value).toBe('9d/mm/yyyy');
    await userEvent.keyboard('{Escape}');
    expect(field.value).toBe('01/02/2003');
    expect(input.value).toBe('01/02/2003');
  });

  it('leaves Escape alone without a change', async () => {
    const { field } = await date();
    const log = vi.fn();
    field.addEventListener('keydown', event => log(event.defaultPrevented));
    await type(field, '{Escape}');
    expect(log).toHaveBeenCalledWith(false);
  });

  it('formats a value from code', async () => {
    const { field, input } = await date();
    field.value = '31122024';
    expect(field.value).toBe('31/12/2024');
    expect(input.value).toBe('31/12/2024');
  });

  it('stays as it is while read-only', async () => {
    const { field, input } = await date('is-readonly');
    field.focus();
    await settle();
    expect(input.value).toBe('');
  });

  it('can change later', async () => {
    const { field, input } = await inForm(
      'mask="99/99/9999" value="31/12/2024"',
    );
    field.mask = '9999-9999';
    await settle();
    expect(input.value).toBe('3112-2024');
  });
});

describe('tab order', () => {
  it.each([
    ['', ['before', 'x', 'after']],
    ['type="number"', ['before', 'x', 'after']],
    ['tabindex="0"', ['before', 'x', 'after']],
    ['tabindex="-1"', ['before', 'after']],
    ['tabindex="2"', ['x', 'before', 'after']],
  ])('follows the standard attribute: %s', async (attributes, order) => {
    await mount(`
      <input id="start" tabindex="1">
      <input id="before">
      <zwe-input id="x" value="1" has-clear-button ${attributes}></zwe-input>
      <input id="after">`);

    root.querySelector<HTMLElement>('#start')!.focus();

    for (const id of order) {
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe(id);
    }
  });
});

describe('form', () => {
  it('goes back to its first value on reset', async () => {
    const { field, form } = await inForm('value="a"');
    field.value = 'b';
    form.reset();
    expect(field.value).toBe('a');
  });

  it('leaves out a disabled field, and sends a read-only one', async () => {
    const { field, sent } = await inForm('value="a" is-readonly');
    expect(sent()).toEqual([['x', 'a']]);
    field.isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it('is off inside a disabled fieldset', async () => {
    const { input } = await mount(
      '<fieldset disabled><zwe-input></zwe-input></fieldset>',
    );
    expect(input.disabled).toBe(true);
  });

  it.each([
    ['is-required', '', false],
    ['is-required', 'a', true],
    ['is-required is-readonly', '', true],
    ['type="email"', 'a', false],
    ['type="email"', 'a@example.com', true],
    ['type="url"', 'example', false],
    ['type="number" min="3"', '2', false],
    ['type="number" max="0"', '2', false],
    ['type="number" min="3"', '', true],
    ['max-length="2"', 'abc', false],
  ])('with %s, "%s" is valid: %s', async (attributes, value, isValid) => {
    const { form } = await inForm(`${attributes} value="${value}"`);
    expect(form.checkValidity()).toBe(isValid);
  });

  it.each([
    ['a submit button', '<button>Go</button>', 1],
    ['a disabled submit button', '<button disabled>Go</button>', 0],
    ['a single field', '', 1],
    ['a second field and no button', '<input>', 0],
  ])('sends with Enter and %s: %s', async (_name, extra, times) => {
    const { field, form, log } = await mount(
      `<form><zwe-input name="x"></zwe-input>${extra}</form>`,
    );
    const onSubmit = vi.fn(event => {
      event.preventDefault();
      log.push(['submit', String(new FormData(form).get('x'))]);
    });
    form.addEventListener('submit', onSubmit);
    await type(field, 'a{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(times);
    expect(log.slice(0, 2)).toEqual([
      ['zweInput', 'a'],
      ['zweChange', 'a'],
    ]);
  });
});
