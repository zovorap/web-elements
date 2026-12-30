import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/textarea/textarea';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();
  const field = root.querySelector('zwe-textarea')!;
  const form = root.querySelector('form')!;
  const log: [string, string][] = [];

  for (const type of ['zweInput', 'zweChange']) {
    field.addEventListener(type, event =>
      log.push([type, (event as CustomEvent).detail.value]),
    );
  }

  return {
    field,
    form,
    log,
    textarea: field.shadowRoot!.querySelector('textarea')!,
    sent: () => [...new FormData(form)],
  };
}

const inForm = (attributes = '') =>
  mount(
    `<form><zwe-textarea name="x" label="Text" ${attributes}></zwe-textarea></form>`,
  );

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['plain', '<zwe-textarea label="Text"></zwe-textarea>'],
    ['auto-sized', '<zwe-textarea value="a" is-auto-sized></zwe-textarea>'],
    [
      'counter and error',
      '<zwe-textarea value="abc" max-length="2" has-counter errors="No"></zwe-textarea>',
    ],
    [
      'disabled and required',
      '<zwe-textarea label="Text" is-disabled is-required></zwe-textarea>',
    ],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { field } = await mount(html);
    expect(field).toMatchSnapshot();
  });
});

it('tells about every change, and about the result once', async () => {
  const { field, log, sent } = await inForm();
  field.focus();
  await userEvent.keyboard('a{Enter}b');
  expect(sent()).toHaveLength(1);
  expect(field.value).toBe('a\nb');
  await userEvent.tab();
  expect(log).toEqual([
    ['zweInput', 'a'],
    ['zweInput', 'a\n'],
    ['zweInput', 'a\nb'],
    ['zweChange', 'a\nb'],
  ]);
});

it('lets code change what is typed', async () => {
  const { field, textarea } = await inForm('value="a"');
  field.addEventListener('zweInput', () => {
    field.value = 'a';
  });
  await userEvent.click(textarea);
  await userEvent.keyboard('b');
  await settle();
  expect(textarea.value).toBe('a');
});

it('grows and shrinks with its text', async () => {
  const { field, textarea } = await inForm('is-auto-sized');
  const height = textarea.offsetHeight;
  field.value = 'one\ntwo\nthree\n';
  await settle();
  const grown = textarea.offsetHeight;
  expect(grown).toBeGreaterThan(height * 2);
  expect(textarea.scrollHeight).toBeLessThanOrEqual(textarea.clientHeight);
  field.value = 'word '.repeat(300);
  await settle();
  expect(textarea.offsetHeight).toBeGreaterThan(height * 2);
  expect(textarea.scrollHeight).toBeLessThanOrEqual(textarea.clientHeight);
  field.value = '';
  await settle();
  expect(textarea.offsetHeight).toBe(height);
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
      <zwe-textarea id="x" ${attributes}></zwe-textarea>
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

  it('is only valid with a text that fits', async () => {
    const { field, form } = await inForm('is-required max-length="2"');
    expect(form.checkValidity()).toBe(false);
    field.value = '\n';
    expect(form.checkValidity()).toBe(true);
    field.value = 'abc';
    expect(form.checkValidity()).toBe(false);
  });
});
