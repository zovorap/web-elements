import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@components/dialog/dialog';
import '@components/icon/icon';
import { dialogService } from '@services/dialog.service';

const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));
const dialogs = () => [...document.querySelectorAll('zwe-dialog')];
const buttons = (dialog = dialogs()[0]) => [
  ...dialog.shadowRoot!.querySelectorAll<HTMLElement>('.actions button'),
];

const labels = () => buttons().map(button => button.textContent!.trim());

async function click(button: HTMLElement) {
  await userEvent.click(page.elementLocator(button));
}

beforeEach(() => {
  document.documentElement.style.setProperty('--zwe-duration', '0s');

  // There is only one service, so each test starts from the defaults.
  dialogService.configure({
    confirmLabel: 'OK',
    cancelLabel: 'Cancel',
    closeLabel: 'Close',
    class: '',
  });
});

afterEach(async () => {
  dialogService.close();
  await wait();
  expect(dialogs()).toEqual([]);
  document.documentElement.removeAttribute('style');
});

describe('confirm', () => {
  it('tells which button was chosen, and removes the dialog', async () => {
    for (const [index, expected] of [false, true].entries()) {
      const answer = dialogService.confirm({ title: 'Delete it?' });
      await wait();
      expect(labels()).toEqual(['Cancel', 'OK']);
      await click(buttons()[index]);
      expect(await answer).toBe(expected);
      await wait();
      expect(dialogs()).toEqual([]);
    }
  });

  it('is false for Escape and for close, also before it has loaded', async () => {
    const escaped = dialogService.confirm({ title: 'A' });
    await wait();
    await userEvent.keyboard('{Escape}');
    expect(await escaped).toBe(false);
    const closed = dialogService.confirm({ title: 'B' });
    dialogService.close();
    expect(await closed).toBe(false);
  });

  it('chooses yes with Enter, but not for something dangerous', async () => {
    const answer = dialogService.confirm({ title: 'Go on?' });
    await wait();
    await userEvent.keyboard('{Enter}');
    expect(await answer).toBe(true);
    dialogService.confirm({ title: 'Delete it?', variant: 'danger' });
    await wait();
    await userEvent.keyboard('{Enter}');
    await wait();
    expect(dialogs()).toHaveLength(1);
    expect(buttons()[1].classList.contains('--danger')).toBe(true);
  });
});

describe('show', () => {
  it('returns the value of the button', async () => {
    const answer = dialogService.show({
      title: 'Save your changes?',
      actions: [
        { label: 'Discard', value: 'discard' },
        { label: 'Save', value: 'save', variant: 'primary' },
      ],
    });
    await wait();
    await click(buttons()[0]);
    expect(await answer).toBe('discard');
  });

  it('has one button without actions', async () => {
    const answer = dialogService.show({ title: 'Done' });
    await wait();
    expect(labels()).toEqual(['OK']);
    dialogs()[0].shadowRoot!.querySelector<HTMLElement>('.close')!.click();
    expect(await answer).toBe(undefined);
  });

  it('shows the title as written, and cleans the content', async () => {
    dialogService.show({ title: '<b>A</b>', content: 'Plain' });
    dialogService.show({ title: 'B', content: '<b>Hi</b><img src="x">' });
    await wait();
    const [one, two] = dialogs();
    expect(one.shadowRoot!.querySelector('h2')!.textContent).toBe('<b>A</b>');
    expect(one.textContent).toBe('Plain');
    expect(two.querySelector('.zwe-html')!.innerHTML).toBe('<b>Hi</b>');
  });

  it('is in front of a dialog that is already open', async () => {
    const first = dialogService.confirm({ title: 'One' });
    await wait();
    const second = dialogService.confirm({ title: 'Two' });
    await wait();
    await click(buttons(dialogs()[1])[1]);
    expect(await second).toBe(true);
    await click(buttons(dialogs()[0])[1]);
    expect(await first).toBe(true);
  });
});

describe('configure', () => {
  it('sets the texts and the class, and changes only what it gets', async () => {
    dialogService.configure({ confirmLabel: 'Ja', class: ' plum  big ' });
    dialogService.configure({ cancelLabel: 'Nee', closeLabel: 'Sluiten' });
    dialogService.configure({ confirmLabel: undefined });
    dialogService.confirm({ title: 'Zeker?' });
    await wait();
    const [dialog] = dialogs();
    expect(labels()).toEqual(['Nee', 'Ja']);
    expect(dialog.closeLabel).toBe('Sluiten');
    expect(dialog.classList.contains('plum')).toBe(true);
    expect(dialog.classList.contains('big')).toBe(true);
  });

  it('lets one question have its own texts', async () => {
    dialogService.confirm({ title: 'Delete it?', confirmLabel: 'Delete' });
    await wait();
    expect(labels()).toEqual(['Cancel', 'Delete']);
  });
});
