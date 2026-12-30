import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@components/icon/icon';
import '@components/toast/toast';
import { toastService } from '@services/toast.service';

const root = document.createElement('main');
const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));

const toasts = () => [...document.querySelectorAll('zwe-toast')];
const titles = (toast: Element, place = '') =>
  [...toast.shadowRoot!.querySelectorAll(`${place}.title`)].map(
    title => title.textContent,
  );

beforeEach(() => document.body.append(root));

afterEach(() => {
  root.replaceChildren();

  for (const toast of toasts()) {
    toast.remove();
  }
});

describe('toastService', () => {
  it('needs no tag, and keeps the order of calls in a row', async () => {
    await Promise.all([
      toastService.show({ title: 'One' }),
      toastService.show({ title: 'Two' }),
      toastService.show({ title: 'Three', position: 'top-right' }),
    ]);
    await wait();
    expect(toasts().map(each => titles(each))).toEqual([
      ['One', 'Two', 'Three'],
    ]);
  });

  it('shows messages in several places', async () => {
    await toastService.show({ title: 'One', position: 'bottom-left' });
    await toastService.show({ title: 'Two' });
    await toastService.show({ title: 'Three', position: 'bottom-left' });
    await wait();
    const [toast, ...others] = toasts();
    expect(others).toEqual([]);
    expect(titles(toast, '.--bottom.--left ')).toEqual(['One', 'Three']);
    expect(titles(toast, '.--top.--right ')).toEqual(['Two']);
  });

  it('leaves a tag of the page alone, also at the same position', async () => {
    root.innerHTML = '<zwe-toast position="bottom-center"></zwe-toast>';
    await wait();
    const toast = root.querySelector('zwe-toast')!;
    await toast.show({ title: 'Its own' });
    await toastService.show({ title: 'One', position: 'bottom-center' });
    await toastService.show({ title: 'Two' });
    await wait();
    expect(titles(toast)).toEqual(['Its own']);
    await toastService.close();
    await wait();
    expect(toasts().map(each => titles(each))).toEqual([['Its own'], []]);
  });

  it('makes a new element after a page removed the last one', async () => {
    await toastService.show({ title: 'One' });
    toasts()[0].remove();
    expect(toasts()).toEqual([]);
    await toastService.show({ title: 'Two' });
    await wait();
    expect(toasts().map(each => titles(each))).toEqual([['Two']]);
  });

  it('closes one message, or all', async () => {
    const id = await toastService.show({ title: 'One' });
    await toastService.show({ title: 'Two' });
    await toastService.show({ title: 'Three', position: 'bottom-left' });
    await wait();
    await toastService.close(id);
    await wait();
    expect(toasts().map(each => titles(each))).toEqual([['Two', 'Three']]);
    await toastService.close();
    await wait();
    expect(toasts().map(each => titles(each))).toEqual([[]]);
  });
});

describe('configure', () => {
  // There is only one service, so each test starts from the defaults.
  beforeEach(() =>
    toastService.configure({
      position: 'top-right',
      label: 'Notifications',
      closeLabel: 'Close',
      class: '',
    }),
  );

  it('does not add anything to the page', () => {
    toastService.configure({ position: 'top-left' });
    expect(toasts()).toEqual([]);
  });

  it('gives messages at every position the same look and labels', async () => {
    const style = document.createElement('style');
    style.textContent = '.plum.big { --zwe-toast-width: 200px; }';
    root.append(style);
    toastService.configure({
      position: 'bottom-center',
      label: 'Meldingen',
      closeLabel: 'Sluiten',
      class: ' plum  big ',
    });
    const positions = [
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
    ] as const;
    await toastService.show({ title: 'Hi' });

    for (const position of positions) {
      await toastService.show({ title: 'Hi', position });
    }

    await wait();
    const [toast, ...others] = toasts();
    expect(others).toEqual([]);
    expect(toast.label).toBe('Meldingen');
    expect(titles(toast, '.--bottom.--center ')).toHaveLength(2);
    const boxes = [
      ...toast.shadowRoot!.querySelectorAll<HTMLElement>('.toast'),
    ];
    expect(boxes).toHaveLength(7);

    for (const box of boxes) {
      expect(box.offsetWidth).toBe(200);
      expect(box.querySelector('.close')!.ariaLabel).toBe('Sluiten');
    }
  });

  it('also works after the first message, and changes only what it gets', async () => {
    toastService.configure({ closeLabel: 'Sluiten', class: 'plum' });
    await toastService.show({ title: 'One' });
    toastService.configure({
      position: 'bottom-left',
      class: 'teal',
      closeLabel: undefined,
    });
    await toastService.show({ title: 'Two' });
    await wait();
    const [toast] = toasts();
    expect(titles(toast, '.--top.--right ')).toEqual(['One']);
    expect(titles(toast, '.--bottom.--left ')).toEqual(['Two']);
    expect(toast.closeLabel).toBe('Sluiten');
    expect([...toast.classList].sort()).toEqual(['hydrated', 'teal']);
  });

  it('keeps the settings after a page removed the element', async () => {
    toastService.configure({ position: 'bottom-left', class: 'plum' });
    await toastService.show({ title: 'One' });
    toasts()[0].remove();
    await toastService.show({ title: 'Two' });
    await wait();
    expect(titles(toasts()[0], '.--bottom.--left ')).toEqual(['Two']);
    expect(toasts()[0].classList.contains('plum')).toBe(true);
  });
});
