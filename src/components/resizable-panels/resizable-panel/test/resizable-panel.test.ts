import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/resizable-panels/resizable-panel/resizable-panel';
import '@components/resizable-panels/resizable-panels';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 60));

async function mount(attributes = '', content = 'Text') {
  root.innerHTML = `
    <zwe-resizable-panels style="inline-size: 608px; block-size: 200px">
      <zwe-resizable-panel label="First" ${attributes}>${content}</zwe-resizable-panel>
      <zwe-resizable-panel>Other</zwe-resizable-panel>
    </zwe-resizable-panels>`;
  await settle();
  const [panel, last] = root.querySelectorAll('zwe-resizable-panel');

  return {
    panel,
    last,
    content: panel.shadowRoot!.querySelector<HTMLElement>('.content')!,
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

it('matches the snapshot', async () => {
  const { panel, last } = await mount('size="40%"');
  expect(panel).toMatchSnapshot('with a divider');
  expect(last).toMatchSnapshot('the last one');
});

describe('content', () => {
  it('scrolls inside the panel when it is too large', async () => {
    const { panel, content } = await mount(
      '',
      '<div style="inline-size: 900px; block-size: 900px"></div>',
    );
    expect([panel.offsetWidth, panel.offsetHeight]).toEqual([308, 200]);
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
  });

  it('can fill the height of the panel', async () => {
    const { panel } = await mount(
      '',
      '<p style="height: 100%; margin: 0">A</p>',
    );
    expect(panel.querySelector('p')!.offsetHeight).toBe(200);
  });

  it('gets the padding from the CSS variable', async () => {
    const { panel, content } = await mount();
    panel.parentElement!.style.setProperty(
      '--zwe-resizable-panels-padding',
      '12px',
    );
    expect(getComputedStyle(content).padding).toBe('12px');
    expect(panel.offsetWidth).toBe(308);
    panel.style.setProperty('--zwe-resizable-panels-padding', '0');
    expect(getComputedStyle(content).padding).toBe('0px');
  });
});
