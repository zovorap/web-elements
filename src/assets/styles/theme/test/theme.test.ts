import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@styles/styles.scss';
import '@components/accordion/accordion';
import '@components/accordion/accordion-item/accordion-item';
import '@components/icon/icon';

const root = document.createElement('main');
root.style.fontFamily = 'sans-serif';
// The mouse can rest here after another test file, and its hover color would end up in the snapshots.
root.style.pointerEvents = 'none';
const accordion =
  '<zwe-accordion><zwe-accordion-item heading="Title" is-open>Text</zwe-accordion-item></zwe-accordion>';

async function mount(html: string) {
  root.innerHTML = html;
  await new Promise(resolve => setTimeout(resolve, 50));
}

/** What a person sees of the first accordion item inside the selector. */
function look(selector = 'main') {
  const item = document.querySelector(`${selector} zwe-accordion-item`)!;
  const find = (part: string) =>
    getComputedStyle(item.shadowRoot!.querySelector(part)!);

  return {
    text: getComputedStyle(item).color,
    border: getComputedStyle(item).borderBlockEndColor,
    font: getComputedStyle(item).fontFamily,
    icon: find('.icon').stroke,
    animation: find('.icon').transitionDuration,
    padding: find('button').padding,
    radius: find('button').borderRadius,
    headingText: find('button').color,
    headingBackground: find('button').backgroundColor,
    contentText: find('.content').color,
    contentBackground: find('.content').backgroundColor,
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('without a theme', () => {
  it('follows the page', async () => {
    await mount(
      `<div style="color: rgb(200, 0, 0); font-family: monospace">${accordion}</div>`,
    );
    expect(look()).toMatchSnapshot();
  });
});

describe('built-in themes', () => {
  it.each(['light', 'dark'])('matches the snapshot: %s', async theme => {
    await mount(`<div data-zwe-theme="${theme}">${accordion}</div>`);
    const { color, backgroundColor, colorScheme } = getComputedStyle(
      root.firstElementChild!,
    );
    expect({
      area: { color, backgroundColor, colorScheme },
      accordion: look(),
    }).toMatchSnapshot();
  });

  it('follows the system setting with auto', async () => {
    const system = matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    await mount(`
      <div id="auto" data-zwe-theme="auto">${accordion}</div>
      <div id="fixed" data-zwe-theme="${system}">${accordion}</div>`);
    expect(look('#auto')).toEqual(look('#fixed'));
  });

  it('can be nested', async () => {
    await mount(`
      <div id="alone" data-zwe-theme="light">${accordion}</div>
      <div data-zwe-theme="dark"><div id="nested" data-zwe-theme="light">${accordion}</div></div>`);
    expect(look('#nested')).toEqual(look('#alone'));
  });
});

describe('custom values', () => {
  it('applies a custom theme and keeps the light values it does not set', async () => {
    await mount(`
      <style>
        [data-zwe-theme='custom'] {
          --zwe-color-accent: rgb(1, 2, 3);
          --zwe-font-family: serif;
          --zwe-space: 10px;
          --zwe-radius: 5px;
          --zwe-duration: 1s;
        }
      </style>
      <div id="light" data-zwe-theme="light">${accordion}</div>
      <div id="custom" data-zwe-theme="custom">${accordion}</div>`);
    expect(look('#custom')).toEqual({
      ...look('#light'),
      icon: 'rgb(1, 2, 3)',
      font: 'serif',
      padding: '35px 30px',
      radius: '5px',
      animation: '1s',
    });
  });

  it('lets a variable of the element win over the theme', async () => {
    await mount(`
      <div data-zwe-theme="dark" style="--zwe-accordion-icon-color: rgb(1, 2, 3); --zwe-accordion-padding-inline: 1px">
        ${accordion}
      </div>`);
    expect(look()).toMatchObject({ icon: 'rgb(1, 2, 3)', padding: '14px 1px' });
  });
});
