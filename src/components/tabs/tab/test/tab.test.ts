import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/tabs/tab/tab';
import '@components/tabs/tabs';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(content: string) {
  root.innerHTML = `
    <zwe-tabs>
      <zwe-tab label="One">${content}</zwe-tab>
      <zwe-tab label="Two">Other</zwe-tab>
    </zwe-tabs>`;
  await settle();
  const [tab, other] = root.querySelectorAll('zwe-tab');

  const panel = ({ shadowRoot }: HTMLElement) =>
    shadowRoot!.querySelector<HTMLElement>('.panel')!;

  return { tab, other, panel: panel(tab), otherPanel: panel(other) };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it('matches the snapshot', async () => {
    const { tab, other } = await mount('Text');
    expect(tab).toMatchSnapshot('open');
    expect(other).toMatchSnapshot('closed');
  });
});

describe('content', () => {
  it('only shows while the tab is open', async () => {
    const { panel, otherPanel } = await mount('Text');
    expect(panel.checkVisibility()).toBe(true);
    expect(otherPanel.checkVisibility()).toBe(false);
  });

  it('takes no room while it is empty', async () => {
    const { tab, panel } = await mount(' <!-- a comment --> ');
    expect(tab.offsetHeight).toBe(0);
    tab.append('Text');
    await settle();
    expect(panel.checkVisibility()).toBe(true);
    tab.replaceChildren();
    await settle();
    expect(panel.checkVisibility()).toBe(false);
  });

  it('has the name of the tab for screen readers', async () => {
    const { tab, panel } = await mount('Text');
    expect(panel.getAttribute('role')).toBe('tabpanel');
    tab.label = 'First';
    await settle();
    expect(panel.getAttribute('aria-label')).toBe('First');
  });
});
