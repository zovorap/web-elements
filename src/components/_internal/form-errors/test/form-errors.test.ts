import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@components/checkbox/checkbox';
import '@components/checkbox-group/checkbox-group';
import '@components/icon/icon';
import '@components/input/input';
import '@components/multiselect/multiselect';
import '@components/radio-group/radio-group';
import '@components/radio-group/radio-button/radio-button';
import '@components/select/select';
import '@components/textarea/textarea';
import '@components/toggle/toggle';
import { ERROR_MESSAGES } from '@constants/form.const';
import type { FormError, FormErrorMessages } from '@models/form.model';
import { formService } from '@services/form.service';

type Field = HTMLElement & {
  errors?: string | FormError[];
  errorMessages?: FormErrorMessages;
};

const REQUIRED = ERROR_MESSAGES.required;
const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 60));
const click = (selector: string) =>
  userEvent.click(root.querySelector(selector)!);
const field = (selector: string) => root.querySelector<Field>(selector)!;

const errorsOf = (selector: string) =>
  [...field(selector).shadowRoot!.querySelectorAll('.errors > *')].map(
    error => error.textContent,
  );

async function mount(html: string) {
  root.innerHTML = `<form>${html}<button id="send">Send</button></form>`;
  root
    .querySelector('form')!
    .addEventListener('submit', event => event.preventDefault());
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe.each([
  ['zwe-input', '<zwe-input id="x" is-required></zwe-input>', 'a'],
  ['zwe-textarea', '<zwe-textarea id="x" is-required></zwe-textarea>', 'a'],
  ['zwe-checkbox', '<zwe-checkbox id="x" is-required></zwe-checkbox>', ' '],
  ['zwe-toggle', '<zwe-toggle id="x" is-required></zwe-toggle>', ' '],
  [
    'zwe-checkbox-group',
    '<zwe-checkbox-group id="x" is-required><zwe-checkbox value="1"></zwe-checkbox><zwe-checkbox value="2"></zwe-checkbox></zwe-checkbox-group>',
    ' ',
  ],
  [
    'zwe-radio-group',
    '<zwe-radio-group id="x" is-required><zwe-radio-button value="1"></zwe-radio-button><zwe-radio-button value="2"></zwe-radio-button></zwe-radio-group>',
    ' ',
  ],
  [
    'zwe-select',
    '<zwe-select id="x" is-required><option>1</option></zwe-select>',
    ' {Enter}',
  ],
  [
    'zwe-multiselect',
    '<zwe-multiselect id="x" is-required><option>1</option></zwe-multiselect>',
    ' {Enter}',
  ],
])('%s', (_name, html, keys) => {
  it('shows an error after a failed submit, until the value is right', async () => {
    await mount(html);
    const onInvalid = vi.fn(event => event.defaultPrevented);
    field('#x').addEventListener('invalid', onInvalid);
    expect(errorsOf('#x')).toEqual([]);
    await click('#send');
    await settle();
    expect(errorsOf('#x')).toEqual([REQUIRED]);
    // The browser shows no popup then.
    expect(onInvalid).toHaveReturnedWith(true);
    expect(field('#x').contains(document.activeElement)).toBe(true);
    await userEvent.keyboard(keys);
    await settle();
    expect(errorsOf('#x')).toEqual([]);
  });

  it('shows an error when people leave it', async () => {
    await mount(html);
    field('#x').focus();
    await settle();
    expect(errorsOf('#x')).toEqual([]);
    root.querySelector<HTMLElement>('#send')!.focus();
    await settle();
    expect(errorsOf('#x')).toEqual([REQUIRED]);
  });

  it('stays quiet when code asks whether the form is valid', async () => {
    await mount(html);
    expect(root.querySelector('form')!.checkValidity()).toBe(false);
    await settle();
    expect(errorsOf('#x')).toEqual([]);
    expect(document.activeElement).toBe(document.body);
  });

  it('hides the error on reset', async () => {
    await mount(html);
    await click('#send');
    await settle();
    root.querySelector('form')!.reset();
    await settle();
    expect(errorsOf('#x')).toEqual([]);
  });

  it('shows errors from the page', async () => {
    await mount(html);
    field('#x').setAttribute('errors', 'Not now');
    await settle();
    expect(errorsOf('#x')).toEqual(['Not now']);
    field('#x').errorMessages = { taken: 'Taken' };
    field('#x').errors = [
      { type: 'taken', message: 'no' },
      { type: 'other', message: 'Other' },
    ];
    await settle();
    expect(errorsOf('#x')).toEqual(['Taken', 'Other']);
    const described = field('#x').shadowRoot!.querySelector(
      '[aria-describedby~="errors"]',
    );
    expect(described).not.toBe(null);
  });

  it('takes another text', async () => {
    await mount(html);
    field('#x').errorMessages = { required: 'Please' };
    await click('#send');
    await settle();
    expect(errorsOf('#x')).toEqual(['Please']);
  });
});

it('goes to the first of several errors', async () => {
  await mount(
    '<zwe-input id="ok"></zwe-input><zwe-input id="a" is-required></zwe-input><zwe-checkbox id="b" is-required></zwe-checkbox><input required>',
  );
  await click('#send');
  await settle();
  expect(document.activeElement?.id).toBe('a');
  expect(errorsOf('#b')).toEqual([REQUIRED]);
});

it('leaves the focus to the browser if its own field is the first', async () => {
  await mount('<input id="a" required><zwe-input is-required></zwe-input>');
  await click('#send');
  await settle();
  expect(document.activeElement?.id).toBe('a');
});

it('does not interrupt typing when code checks the form', async () => {
  await mount(
    '<zwe-input id="a" is-required></zwe-input><zwe-input id="b"></zwe-input>',
  );
  field('#b').addEventListener('zweInput', () =>
    root.querySelector('form')!.checkValidity(),
  );
  field('#b').focus();
  await userEvent.keyboard('x');
  await settle();
  expect(document.activeElement?.id).toBe('b');
  expect(errorsOf('#a')).toEqual([]);
});

it('shows an error after Enter', async () => {
  await mount(
    '<zwe-input id="a"></zwe-input><zwe-input id="b" is-required></zwe-input>',
  );
  field('#a').focus();
  await userEvent.keyboard('{Enter}');
  await settle();
  expect(errorsOf('#b')).toEqual([REQUIRED]);
  expect(document.activeElement?.id).toBe('b');
});

it('does not move a button away during a click on it', async () => {
  await mount('<zwe-input id="a" is-required></zwe-input>');
  field('#a').focus();
  window.dispatchEvent(new PointerEvent('pointerdown'));
  root.querySelector<HTMLElement>('#send')!.focus();
  await settle();
  expect(errorsOf('#a')).toEqual([]);
  window.dispatchEvent(new PointerEvent('pointerup'));
  await settle();
  expect(errorsOf('#a')).toEqual([REQUIRED]);
});

it('shows one error for a group, also for a box that is required itself', async () => {
  await mount(
    '<zwe-checkbox-group id="g"><zwe-checkbox id="a" value="1" is-required></zwe-checkbox><zwe-checkbox id="b" value="2" is-required></zwe-checkbox></zwe-checkbox-group>',
  );
  await click('#send');
  await settle();
  expect(errorsOf('#g')).toEqual([REQUIRED]);
  expect(errorsOf('#a')).toEqual([]);
  expect(document.activeElement?.id).toBe('a');
});

it.each([
  ['type="email" value="a"', ERROR_MESSAGES.email],
  ['type="url" value="a"', ERROR_MESSAGES.url],
  ['type="number" min="3" value="1"', 'Enter 3 or more.'],
  ['type="number" max="3" value="5"', 'Enter 3 or less.'],
  ['max-length="2" value="abc"', 'Use at most 2 characters.'],
])('explains what is wrong with %s', async (attributes, text) => {
  await mount(`<zwe-input id="x" ${attributes}></zwe-input>`);
  await click('#send');
  await settle();
  expect(errorsOf('#x')).toEqual([text]);
});

it('takes texts for all elements from the service', async () => {
  formService.configure({
    errorMessages: { required: 'Verplicht', email: undefined },
  });
  await mount('<zwe-toggle id="x" is-required></zwe-toggle>');
  await click('#send');
  await settle();
  expect(errorsOf('#x')).toEqual(['Verplicht']);
  expect(formService.errorMessages.email).toBe(ERROR_MESSAGES.email);
  formService.configure({ errorMessages: { required: REQUIRED } });
});
