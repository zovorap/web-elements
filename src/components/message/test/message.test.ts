import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/icon/icon';
import '@components/message/message';

const root = document.createElement('main');
const wait = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(html: string) {
  root.innerHTML = html;
  await wait();
  const message = root.querySelector('zwe-message')!;

  return {
    message,
    box: message.shadowRoot!.querySelector('.message')!,
  };
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each(['info', 'success', 'warning', 'error'])(
    'matches the snapshot: %s',
    async type => {
      const { message } = await mount(
        `<zwe-message type="${type}" heading="Saved" content="All of it."></zwe-message>`,
      );
      expect(message).toMatchSnapshot();
    },
  );

  it.each([
    ['only text', '<zwe-message content="All of it."></zwe-message>'],
    [
      'rich text',
      '<zwe-message heading="Saved">All <b>of</b> it.</zwe-message>',
    ],
    ['html', '<zwe-message content="All &lt;b>of&lt;/b> it."></zwe-message>'],
  ])('matches the snapshot: %s', async (_name, html) => {
    const { message } = await mount(html);
    expect(message).toMatchSnapshot();
  });

  it('shows new HTML, and only what is safe', async () => {
    const { message, box } = await mount(
      '<zwe-message content="Hi"></zwe-message>',
    );
    message.content =
      '<a href="javascript:attack()" onclick="attack()">Hi</a><img src="x">';
    await wait();
    expect(message.children).toHaveLength(1);
    expect(message.children[0].innerHTML).toBe('<a>Hi</a>');
    message.content = 'Plain, 2 &lt; 3';
    await wait();
    expect(message.children[0].textContent).toBe('Plain, 2 < 3');
    message.content = '';
    await wait();
    expect(message.children).toHaveLength(0);
    expect(box.querySelector('.--empty')).not.toBeNull();
  });

  it('shows its own content instead of HTML', async () => {
    const { message, box } = await mount(
      '<zwe-message content="Hidden">Hi</zwe-message>',
    );
    expect(message.querySelector('.zwe-html')!.checkVisibility()).toBe(false);
    message.firstChild!.remove();
    await wait();
    expect(message.querySelector('.zwe-html')!.checkVisibility()).toBe(true);
    expect(box.querySelector('.--empty')).toBeNull();
  });

  it('shows HTML once in a copy', async () => {
    const { message } = await mount('<zwe-message content="Hi"></zwe-message>');
    const copy = message.cloneNode(true) as HTMLElement;
    root.append(copy);
    await wait();
    expect(copy.textContent).toBe('Hi');
  });
});

/** The contrast between two colors, from 1 to 21, as WCAG defines it. */
function contrast(...colors: string[]) {
  const context = document.createElement('canvas').getContext('2d')!;

  const [light, dark] = colors
    .map(color => {
      // Reads the painted pixel, because browsers write mixed colors in several notations.
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(
        part => {
          const value = part / 255;

          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        },
      );

      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((a, b) => b - a);

  return (light + 0.05) / (dark + 0.05);
}

describe('style', () => {
  it('uses classes of the page in HTML, before its own style', async () => {
    const { message } = await mount(
      `<style>
        p { color: rgb(4, 5, 6); margin: 90px; }
        .note { color: rgb(1, 2, 3); }
      </style>
      <zwe-message content="<p>One</p><p class='note'>Two</p>"></zwe-message>`,
    );
    const [plain, note] = message.querySelectorAll('p');
    expect(getComputedStyle(plain).marginTop).toBe('0px');
    expect(getComputedStyle(note).color).toBe('rgb(1, 2, 3)');
  });

  it('has the same look inside the shadow DOM of another element', async () => {
    root.innerHTML = '<div></div>';
    const shadow = root.firstElementChild!.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<zwe-message content="<h1>Hi</h1>"></zwe-message>';
    await wait();
    const { fontSize } = getComputedStyle(shadow.querySelector('h1')!);
    expect(Number.parseFloat(fontSize)).toBeLessThan(25);
  });

  it.each(
    ['light', 'dark'].flatMap(theme =>
      ['info', 'success', 'warning', 'error'].map(type => [theme, type]),
    ),
  )('is easy to read: %s, %s', async (theme, type) => {
    const [text, background] =
      theme === 'light' ? ['#333', '#fff'] : ['#f3f3f4', '#1f2023'];
    const { message, box } = await mount(
      `<div style="color-scheme: ${theme}; --zwe-color-text: ${text}; --zwe-color-background: ${background}">
        <zwe-message type="${type}" heading="Saved"></zwe-message>
      </div>`,
    );
    const icon = message.shadowRoot!.querySelector('.icon')!;
    const { color, backgroundColor } = getComputedStyle(box);
    expect(contrast(color, backgroundColor)).toBeGreaterThan(4.5);
    // Buttons have the color of the icon.
    expect(
      contrast(getComputedStyle(icon).color, backgroundColor),
    ).toBeGreaterThan(4.5);
  });

  it('has its own color for text, icon and background', async () => {
    const { message, box } = await mount(
      '<zwe-message type="error" heading="No"></zwe-message>',
    );
    const icon = message.shadowRoot!.querySelector('.icon')!;
    const before = getComputedStyle(box).backgroundColor;
    message.style.setProperty('--zwe-message-error-color', 'rgb(4, 5, 6)');
    expect(getComputedStyle(icon).color).toBe('rgb(4, 5, 6)');
    expect(getComputedStyle(box).color).toBe('rgb(4, 5, 6)');
    expect(getComputedStyle(box).backgroundColor).not.toBe(before);
  });

  it.each(['info', 'success', 'warning', 'error'])(
    'has its own background and color: %s',
    async type => {
      const { message, box } = await mount(
        `<zwe-message type="${type}" heading="No"></zwe-message>`,
      );
      const before = getComputedStyle(box).color;
      const set = (name: string, value: string) =>
        message.style.setProperty(`--zwe-message-${type}-${name}`, value);
      set('background', 'rgb(1, 2, 3)');
      expect(getComputedStyle(box).backgroundColor).toBe('rgb(1, 2, 3)');
      expect(getComputedStyle(box).color).toBe(before);
      set('color', 'rgb(4, 5, 6)');
      expect(getComputedStyle(box).backgroundColor).toBe('rgb(1, 2, 3)');
      expect(getComputedStyle(box).color).toBe('rgb(4, 5, 6)');
    },
  );

  it('gives links and buttons inside its color', async () => {
    await mount(
      '<zwe-message style="--zwe-message-info-color: rgb(1, 2, 3)"><a style="color: var(--zwe-color-accent)">More</a></zwe-message>',
    );
    expect(getComputedStyle(root.querySelector('a')!).color).toBe(
      'rgb(1, 2, 3)',
    );
  });

  it('has no space for text that is not there', async () => {
    const { message, box } = await mount(
      '<zwe-message heading="Saved"></zwe-message>',
    );
    const before = box.clientHeight;
    message.append('All of it.');
    await wait();
    const text = message.shadowRoot!.querySelector<HTMLElement>('.text')!;
    expect(box.clientHeight).toBeCloseTo(before + text.offsetHeight + 4, -0.5);
  });

  it('fills the width of its place', async () => {
    const { box } = await mount(
      '<div style="width: 300px"><zwe-message heading="Hi"></zwe-message></div>',
    );
    expect(box.getBoundingClientRect().width).toBe(300);
  });
});
