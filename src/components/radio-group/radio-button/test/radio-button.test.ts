import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/radio-group/radio-button/radio-button';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await settle();

  return root.querySelector('zwe-radio-button')!;
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['default', '<zwe-radio-button label="Small"></zwe-radio-button>'],
    [
      'checked',
      '<zwe-radio-button label="Small" is-checked></zwe-radio-button>',
    ],
    [
      'disabled',
      '<zwe-radio-button label="Small" is-disabled></zwe-radio-button>',
    ],
    [
      'rich label',
      '<zwe-radio-button>Small <small>30 cm</small></zwe-radio-button>',
    ],
  ])('matches the snapshot: %s', async (_name, html) => {
    expect(await mount(html)).toMatchSnapshot();
  });
});

describe('style', () => {
  it('uses the accent color of the theme, or its own', async () => {
    const radio = await mount(
      '<div style="--zwe-color-accent: rgb(1, 2, 3); --zwe-duration: 0s"><zwe-radio-button is-checked></zwe-radio-button></div>',
    );
    const circle = radio.shadowRoot!.querySelector<HTMLElement>('.box')!;
    expect(getComputedStyle(circle).backgroundColor).toBe('rgb(1, 2, 3)');
    radio.style.setProperty('--zwe-radio-button-active-color', 'rgb(4, 5, 6)');
    radio.style.setProperty('--zwe-radio-button-size', '30px');
    expect(getComputedStyle(circle).backgroundColor).toBe('rgb(4, 5, 6)');
    expect(circle.offsetWidth).toBe(30);
  });
});
