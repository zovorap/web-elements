import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/checkbox/checkbox';
import '@components/checkbox-group/checkbox-group';
import '@components/icon/icon';
import '@components/multiselect/multiselect';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

const OPTIONS = `
  <option value="a">Apple</option>
  <option value="b">Banana</option>
  <option value="c" disabled>Cherry</option>
  <option value="d">Date</option>`;

async function mount(attributes = '', options = OPTIONS) {
  root.innerHTML = `<form><zwe-multiselect name="x" label="Fruit" ${attributes}>${options}</zwe-multiselect></form>`;
  await settle();
  const field = root.querySelector('zwe-multiselect')!;
  const form = root.querySelector('form')!;
  const log: string[][] = [];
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
    sent: () => [...new FormData(form)].map(([, value]) => value),
  };
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['closed', '', false],
    ['open, some selected', 'select-all-label="All"', true],
  ])('matches the snapshot: %s', async (_name, attributes, isOpen) => {
    const { field, find } = await mount(attributes);

    if (isOpen) {
      field.value = ['a'];
      find('.box').click();
      await settle();
      // Depends on the size of the window.
      find('#menu').removeAttribute('style');
    }

    expect(field).toMatchSnapshot();
  });
});

describe('choosing', () => {
  it('stays open, and takes back a second click', async () => {
    const { find, control, log, isShown, sent } = await mount();
    await userEvent.click(control);
    await settle();
    await userEvent.click(find('#option-1'));
    await userEvent.click(find('#option-0'));
    expect(isShown()).toBe(true);
    // In the order of the options, like the browser's own select.
    expect(sent()).toEqual(['a', 'b']);
    await userEvent.click(find('#option-1'));
    expect(log).toEqual([['b'], ['b', 'a'], ['a']]);
  });

  it('works with the keyboard', async () => {
    const { field, isShown } = await mount();
    field.focus();
    await press('{ArrowDown} {ArrowDown}{Enter}');
    expect(field.value).toEqual(['a', 'b']);
    expect(isShown()).toBe(true);
    await press('{Escape}');
    expect(isShown()).toBe(false);
    expect(field.value).toEqual(['a', 'b']);
  });

  it('shows labels in the order of the options, and then a count', async () => {
    const { field, control } = await mount();
    field.value = ['b', 'a'];
    await settle();
    expect(control.textContent).toBe('Apple, Banana');
    field.value = ['b', 'a', 'd'];
    await settle();
    expect(control.textContent).toBe('3 selected');
    field.countLabel = '{count} gekozen';
    await settle();
    expect(control.textContent).toBe('3 gekozen');
    field.maxLabels = 3;
    await settle();
    expect(control.textContent).toBe('Apple, Banana, Date');
  });

  it('empties everything but disabled options', async () => {
    const { field, find, log } = await mount('has-clear-button');
    field.value = ['a', 'c'];
    await settle();
    await userEvent.click(find('.clear'));
    expect(log).toEqual([['c']]);
  });
});

it('shows the border of an empty box in the color of the text', async () => {
  const { find } = await mount('style="--zwe-multiselect-mark-color: red"');
  find('.box').click();
  await settle();
  const { borderTopColor } = getComputedStyle(find('.check'));
  // A mix with red would have more red than blue.
  const [red, , blue] = borderTopColor.match(/[\d.]+/g)!.map(Number);
  expect(red).toBe(blue);
});

describe('select all', () => {
  it('is bold, with the options indented like in a checkbox group', async () => {
    const { find } = await mount('select-all-label="All"');
    root.insertAdjacentHTML(
      'beforeend',
      '<zwe-checkbox-group select-all-label="All"><zwe-checkbox label="A"></zwe-checkbox></zwe-checkbox-group>',
    );
    find('.box').click();
    await settle();

    const group = root.querySelector('zwe-checkbox-group')!.shadowRoot!;
    const inGroup = group.querySelector('.select-all')!;
    const option = root.querySelector('zwe-checkbox')!;
    const left = (element: Element) => element.getBoundingClientRect().left;

    expect(left(find('#option-1 .check')) - left(find('.check'))).toBeCloseTo(
      left(option) - left(inGroup),
      1,
    );
    expect(getComputedStyle(find('#option-0')).fontWeight).toBe(
      getComputedStyle(inGroup).fontWeight,
    );
    expect(getComputedStyle(find('#option-1')).fontWeight).toBe('400');
  });

  it('selects and unselects all but disabled options', async () => {
    const { field, find } = await mount('select-all-label="All"');
    field.focus();
    await press('{ArrowDown}');
    expect(find('.check').className).toContain('--none');
    await press('{ArrowDown} ');
    expect(find('.check').className).toContain('--some');
    await press('{Home} ');
    expect(field.value).toEqual(['a', 'b', 'd']);
    expect(find('.check').className).toContain('--all');
    await press(' ');
    expect(field.value).toEqual([]);
  });

  it('only changes what the filter shows', async () => {
    const { field, find } = await mount('select-all-label="All" has-filter');
    field.value = ['d'];
    field.focus();
    await press('{ArrowDown}an');
    find('#option-0').click();
    await settle();
    expect(field.value).toEqual(['d', 'b']);
    // The filter stays, to choose more.
    expect((find('#filter') as HTMLInputElement).value).toBe('an');
  });
});

describe('form', () => {
  it('starts with the selected tags, and goes back to them on reset', async () => {
    const { field, form, sent } = await mount(
      '',
      '<option selected>1</option><option>2</option><option selected>3</option>',
    );
    expect(sent()).toEqual(['1', '3']);
    field.value = ['2'];
    form.reset();
    expect(sent()).toEqual(['1', '3']);
  });

  it('leaves out disabled options and unknown values', async () => {
    const { field, sent } = await mount();
    field.value = ['a', 'c', 'unknown'];
    expect(sent()).toEqual(['a']);
    field.isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it('follows a changed name', async () => {
    const { field, form } = await mount();
    field.value = ['a'];
    field.name = 'y';
    await settle();
    expect([...new FormData(form)]).toEqual([['y', 'a']]);
  });

  it('asks for at least one option when it is required', async () => {
    const { field, form } = await mount('is-required');
    expect(form.checkValidity()).toBe(false);
    field.value = ['a'];
    expect(form.checkValidity()).toBe(true);
  });

  it('treats a missing value as empty', async () => {
    const { field, control, sent } = await mount();
    (field as { value?: string[] }).value = undefined;
    await settle();
    expect(control.textContent).toBe('Select');
    expect(sent()).toEqual([]);
  });
});

describe('tab order', () => {
  it.each([
    ['', 'x'],
    ['tabindex="-1"', 'after'],
  ])('follows the standard attribute: %s', async (attributes, id) => {
    await mount(`id="x" ${attributes}`);
    root.insertAdjacentHTML('afterbegin', '<input id="before">');
    root.insertAdjacentHTML('beforeend', '<input id="after">');
    root.querySelector<HTMLElement>('#before')!.focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.id).toBe(id);
  });
});
