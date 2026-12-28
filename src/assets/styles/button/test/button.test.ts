import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@styles/styles.scss';
import '@components/icon/icon';

const looks = ['primary', 'secondary', 'tertiary', 'text', 'danger'];
const icon = '<zwe-icon name="check"></zwe-icon>';

const root = document.createElement('main');
root.style.font = '16px sans-serif';

async function mount(html: string) {
  root.innerHTML = html;
  await new Promise(resolve => setTimeout(resolve, 50));
}

const find = (selector = '.zwe-button') =>
  root.querySelector<HTMLElement>(selector)!;

/** What a person sees of a button. */
function look(selector?: string) {
  const style = getComputedStyle(find(selector));

  return {
    text: style.color,
    background: style.backgroundColor,
    border: style.borderColor,
    font: `${style.fontWeight} ${style.fontSize}/${style.lineHeight} ${style.fontFamily}`,
    padding: style.padding,
    radius: style.borderRadius,
    decoration: style.textDecorationLine,
    opacity: style.opacity,
    cursor: style.cursor,
  };
}

function size(selector?: string) {
  const { width, height } = find(selector).getBoundingClientRect();

  return { width, height };
}

/** Contrast between two colors, from 1 to 21. Transparent layers go on top of the page color. */
function contrast(text: string, layers: string[]) {
  const context = document.createElement('canvas').getContext('2d')!;

  const luminance = (colors: string[]) => {
    for (const color of colors) {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }

    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map(value => {
      const part = value / 255;

      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const [dark, light] = [luminance(layers), luminance([...layers, text])].sort(
    (a, b) => a - b,
  );

  return (light + 0.05) / (dark + 0.05);
}

beforeEach(() => {
  // The mouse can rest here after another test file, and its hover color would end up in the snapshots.
  root.style.pointerEvents = 'none';
  document.body.append(root);
});

afterEach(() => root.remove());

describe('looks', () => {
  it.each(looks)('matches the snapshot without a theme: %s', async name => {
    await mount(
      `<button class="zwe-button --${name}" type="button">Save</button>`,
    );
    expect(look()).toMatchSnapshot();
  });

  it.each(['light', 'dark'].flatMap(theme => looks.map(name => [theme, name])))(
    'is readable and matches the snapshot: %s %s',
    async (theme, name) => {
      await mount(
        `<div data-zwe-theme="${theme}"><button class="zwe-button --${name}" type="button">Save</button></div>`,
      );
      const { text, background } = look();
      const page = getComputedStyle(root.firstElementChild!).backgroundColor;
      expect(contrast(text, [page, background])).toBeGreaterThanOrEqual(4.5);
      expect({ text, background, border: look().border }).toMatchSnapshot();
    },
  );

  it('looks the same on other tags', async () => {
    await mount(`
      <button class="zwe-button --secondary" type="button">Save</button>
      <a class="zwe-button --secondary" href="#save">Save</a>`);
    expect(look('a')).toEqual(look('button'));
    expect(size('a')).toEqual(size('button'));
  });

  it('leaves tags without the class alone', async () => {
    await mount(
      '<button class="--primary --small" type="button">Save</button>',
    );
    const styled = look('button');
    await mount('<button type="button">Save</button>');
    expect(styled).toEqual(look('button'));
  });

  it('takes its corners from the theme when it sets them', async () => {
    await mount(`
      <div data-zwe-theme="light" style="--zwe-radius: 10px">
        <button class="zwe-button --primary" type="button">Save</button>
      </div>`);
    expect(look().radius).toBe('10px');
  });

  it('lets one class of the page win', async () => {
    await mount(`
      <style>.mine { color: rgb(1, 2, 3); background-color: rgb(4, 5, 6); }</style>
      <button class="zwe-button --primary mine" type="button">Save</button>`);
    expect(look()).toMatchObject({
      text: 'rgb(1, 2, 3)',
      background: 'rgb(4, 5, 6)',
    });
  });
});

describe('hover and press', () => {
  beforeEach(() => {
    root.style.pointerEvents = '';
    root.style.setProperty('--zwe-duration', '0s');
  });

  afterEach(async () => {
    await userEvent.keyboard('[/Space]');
    await userEvent.unhover(root);
    root.style.removeProperty('--zwe-duration');
  });

  /** The colors and shadow of the button at rest, under the mouse, and while it is pressed with the Space key. */
  async function states() {
    const colors = () => {
      const { text, background, border } = look();

      return {
        text,
        background,
        border,
        shadow: getComputedStyle(find()).boxShadow,
      };
    };

    await userEvent.unhover(root);
    const rest = colors();
    await userEvent.hover(find());
    const hover = colors();
    find().focus();
    await userEvent.keyboard('[Space>]');
    const pressed = colors();

    return { rest, hover, pressed };
  }

  /** Hovering raises a button, or tints it when it has no surface. Pressing puts it back down. */
  function expectFeedback(
    name: string,
    { rest, hover, pressed }: Awaited<ReturnType<typeof states>>,
  ) {
    if (name === 'text') {
      expect(hover.shadow).toBe('none');
      expect(hover.background).not.toBe(rest.background);
    } else {
      expect(hover).toEqual({ ...rest, shadow: expect.stringContaining('px') });
    }

    expect(pressed.shadow).toBe('none');
    expect(pressed.background).not.toBe(rest.background);
    expect(pressed.background).not.toBe(hover.background);
  }

  it.each(['light', 'dark'].flatMap(theme => looks.map(name => [theme, name])))(
    'changes, stays readable and matches the snapshot: %s %s',
    async (theme, name) => {
      await mount(
        `<div data-zwe-theme="${theme}"><button class="zwe-button --${name}" type="button">Save</button></div>`,
      );
      const { rest, hover, pressed } = await states();
      const page = getComputedStyle(root.firstElementChild!).backgroundColor;

      for (const { text, background } of [hover, pressed]) {
        expect(contrast(text, [page, background])).toBeGreaterThanOrEqual(4.5);
      }

      expectFeedback(name, { rest, hover, pressed });
      expect({ hover, pressed }).toMatchSnapshot();
    },
  );

  it.each(looks)('changes without a theme: %s', async name => {
    await mount(
      `<button class="zwe-button --${name}" type="button">Save</button>`,
    );
    expectFeedback(name, await states());
  });

  it('does not react when disabled', async () => {
    await mount(
      '<button class="zwe-button --primary" type="button" disabled>Save</button>',
    );
    const rest = look();
    await userEvent.hover(find(), { force: true });
    expect(find().matches(':hover')).toBe(true);
    expect(look()).toEqual(rest);
    expect(getComputedStyle(find()).boxShadow).toBe('none');
  });
});

describe('small', () => {
  it('is smaller than a normal button', async () => {
    await mount(`
      <button id="normal" class="zwe-button --primary" type="button">Save</button>
      <button id="small" class="zwe-button --primary --small" type="button">Save</button>`);
    expect(size('#normal').height).toBe(44);
    expect(size('#small').height).toBe(29.5);
    expect(size('#small').width).toBeLessThan(size('#normal').width);
  });
});

describe('icon', () => {
  it.each(['', '--small'])('is square without a label: "%s"', async small => {
    await mount(
      `<button class="zwe-button --primary ${small}" type="button">${icon}</button>`,
    );
    expect(size().width).toBeCloseTo(size().height, 1);
  });

  it('keeps the height and the color of the label', async () => {
    await mount(`
      <button id="plain" class="zwe-button --primary" type="button">Save</button>
      <button id="before" class="zwe-button --primary" type="button">${icon} Save</button>
      <button id="after" class="zwe-button --primary" type="button">Save ${icon}</button>`);
    expect(size('#before').height).toBe(size('#plain').height);
    expect(size('#after')).toEqual(size('#before'));
    expect(getComputedStyle(find('#before zwe-icon')).stroke).toBe(
      look('#before').text,
    );
  });
});

describe('disabled', () => {
  const disabled = { opacity: '0.5', cursor: 'not-allowed' };

  it.each([
    '<button class="zwe-button --primary" disabled>Save</button>',
    '<button class="zwe-button --primary --disabled">Save</button>',
    '<a class="zwe-button --primary --disabled">Save</a>',
    '<a class="zwe-button --primary" disabled>Save</a>',
    '<fieldset disabled><button class="zwe-button --primary">Save</button></fieldset>',
  ])('looks disabled: %s', async html => {
    await mount(html);
    expect(look()).toMatchObject(disabled);
  });

  it('ignores the mouse on tags that the browser cannot disable', async () => {
    root.style.pointerEvents = '';
    await mount(`
      <a id="on" class="zwe-button --primary" href="#on">Save</a>
      <a id="off" class="zwe-button --primary --disabled" href="#off">Save</a>`);

    const hit = (selector: string) => {
      const { x, y, width, height } = find(selector).getBoundingClientRect();

      return document.elementFromPoint(x + width / 2, y + height / 2);
    };

    expect(hit('#on')).toBe(find('#on'));
    expect(hit('#off')).not.toBe(find('#off'));
  });
});
