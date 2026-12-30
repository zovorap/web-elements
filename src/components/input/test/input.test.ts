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
    ['tabindex="0"', ['before', 'x', 'after']],
    ['tabindex="-1"', ['before', 'after']],
    ['tabindex="2"', ['x', 'before', 'after']],
  ])('follows the standard attribute: %s', async (attributes, order) => {
    await mount(`
      <input id="start" tabindex="1">
      <input id="before">
      <zwe-input id="x" value="a" has-clear-button ${attributes}></zwe-input>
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
