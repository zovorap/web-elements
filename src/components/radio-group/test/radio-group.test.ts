import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@styles/styles.scss';
import '@components/radio-group/radio-group';
import '@components/radio-group/radio-button/radio-button';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));
const radio = (id: string) =>
  root.querySelector<HTMLZweRadioButtonElement>(`#${id}`)!;
const group = () => root.querySelector('zwe-radio-group')!;
const form = () => root.querySelector('form')!;
const sent = () => [...new FormData(form())];
const checkedIds = () =>
  [...root.querySelectorAll('zwe-radio-button')]
    .filter(option => option.isChecked)
    .map(option => option.id);

async function mount(attributes = '', checked = '') {
  root.innerHTML = `
    <form>
      <button type="button">Before</button>
      <zwe-radio-group label="Size" name="size" ${attributes}>
        <zwe-radio-button id="s" value="s" label="Small"></zwe-radio-button>
        <zwe-radio-button id="m" value="m" label="Medium" ${checked}></zwe-radio-button>
        <div><zwe-radio-button id="l" value="l" label="Large"></zwe-radio-button></div>
      </zwe-radio-group>
      <button type="button">After</button>
    </form>`;
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['default', ''],
    ['row, required, with a value', 'orientation="row" is-required value="s"'],
    ['disabled', 'is-disabled'],
    ['buttons', 'variant="buttons"'],
    ['merged buttons', 'variant="merged-buttons"'],
    ['small buttons', 'variant="small-buttons"'],
    ['small merged buttons', 'variant="small-merged-buttons"'],
  ])('matches the snapshot: %s', async (_name, attributes) => {
    await mount(attributes);
    expect(group()).toMatchSnapshot();
  });
});

describe('choosing', () => {
  it('starts with the checked option, or with its own value', async () => {
    await mount('', 'is-checked');
    expect(group().value).toBe('m');
    await mount('value="l"', 'is-checked');
    expect(checkedIds()).toEqual(['l']);
  });

  it('chooses with a click, and fires once', async () => {
    await mount();
    const log = vi.fn();
    group().addEventListener('zweChange', e =>
      log((e as CustomEvent).detail.value),
    );
    await userEvent.click(radio('l'));
    await userEvent.click(radio('l'));
    expect(checkedIds()).toEqual(['l']);
    expect(log.mock.calls).toEqual([['l']]);
  });

  it('chooses with a click anywhere on a button', async () => {
    await mount('variant="buttons" orientation="column"');
    const { width, height } = radio('m').getBoundingClientRect();
    const surface = radio('m').shadowRoot!.querySelector('.choice')!;
    expect(surface.getBoundingClientRect().width).toBeCloseTo(width);
    await userEvent.click(radio('m'), {
      position: { x: width - 4, y: height - 4 },
    });
    expect(group().value).toBe('m');
  });

  it('does nothing for disabled options', async () => {
    await mount();
    radio('s').isDisabled = true;
    await settle();
    radio('s').click();
    expect(group().value).toBeUndefined();
    group().isDisabled = true;
    radio('m').click();
    expect(group().value).toBeUndefined();
  });

  it('follows options that are changed from code', async () => {
    await mount('', 'is-checked');
    radio('s').isChecked = true;
    await settle();
    expect(group().value).toBe('s');
    expect(checkedIds()).toEqual(['s']);
    radio('s').isChecked = false;
    await settle();
    expect(group().value).toBeUndefined();
  });

  it('applies its value to an option that is added later', async () => {
    await mount('', 'is-checked');
    group().value = 'xl';
    await settle();
    group().insertAdjacentHTML(
      'beforeend',
      '<zwe-radio-button id="xl" value="xl"></zwe-radio-button>',
    );
    await settle();
    expect(group().value).toBe('xl');
    expect(checkedIds()).toEqual(['xl']);
  });
});

describe('keyboard', () => {
  const focused = () => document.activeElement;

  it('has one stop for the Tab key', async () => {
    await mount('', 'is-checked');
    const [before, after] = root.querySelectorAll('button');
    before.focus();
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe(radio('m'));
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe(after);
  });

  it('chooses with arrows, wraps around and skips disabled options', async () => {
    await mount();
    radio('m').isDisabled = true;
    await settle();
    radio('s').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(checkedIds()).toEqual(['l']);
    expect(focused()).toBe(radio('l'));
    await userEvent.keyboard('{ArrowRight}');
    expect(checkedIds()).toEqual(['s']);
    await userEvent.keyboard('{ArrowUp}');
    expect(checkedIds()).toEqual(['l']);
  });

  it('chooses the focused option with Space', async () => {
    await mount();
    radio('s').focus();
    expect(checkedIds()).toEqual([]);
    await userEvent.keyboard(' ');
    expect(checkedIds()).toEqual(['s']);
  });
});

describe('tab order', () => {
  it.each([
    ['', ['before', 'two', 'after']],
    ['tabindex="-1"', ['before', 'after']],
    ['tabindex="2"', ['two', 'before', 'after']],
  ])('follows the standard attribute: %s', async (attributes, order) => {
    root.innerHTML = `
      <input id="start" tabindex="1">
      <input id="before">
      <zwe-radio-group id="group" value="2" ${attributes}>
        <zwe-radio-button id="one" value="1"></zwe-radio-button>
        <zwe-radio-button id="two" value="2"></zwe-radio-button>
      </zwe-radio-group>
      <input id="after">`;
    await settle();
    root.querySelector<HTMLElement>('#start')!.focus();

    for (const id of order) {
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe(id);
    }
  });
});

describe('form', () => {
  it('sends the chosen value', async () => {
    await mount();
    expect(sent()).toEqual([]);
    group().value = 'l';
    expect(sent()).toEqual([['size', 'l']]);
    group().isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it.each(['is-checked', ''])(
    'goes back to its first state on reset: %s',
    async checked => {
      await mount('', checked);
      const before = checkedIds();
      await userEvent.click(radio('s'));
      form().reset();
      await settle();
      expect(checkedIds()).toEqual(before);
    },
  );

  it('asks for a choice when it is required', async () => {
    await mount('is-required');
    expect(form().checkValidity()).toBe(false);
    form().reportValidity();
    expect(document.activeElement).toBe(radio('s'));
    await userEvent.click(radio('m'));
    expect(form().checkValidity()).toBe(true);
  });

  it('is off inside a disabled fieldset', async () => {
    root.innerHTML = `
      <fieldset disabled>
        <zwe-radio-group value="s"><zwe-radio-button id="s" value="s"></zwe-radio-button></zwe-radio-group>
      </fieldset>`;
    await settle();
    expect(radio('s').isGroupDisabled).toBe(true);
    expect(checkedIds()).toEqual(['s']);
  });
});

describe('buttons', () => {
  const options = () => [
    ...root.querySelectorAll<HTMLZweRadioButtonElement>('zwe-radio-button'),
  ];
  const surface = (option: HTMLElement) =>
    option.shadowRoot!.querySelector('.box')!.getBoundingClientRect();
  const shapes = () => options().map(option => option.buttonShape);

  async function mountButtons(attributes: string, width: string) {
    root.innerHTML = `
      <div style="width: ${width}">
        <zwe-radio-group label="View" ${attributes}>
          <zwe-radio-button value="1" label="Day"></zwe-radio-button>
          <zwe-radio-button value="2" label="Week"></zwe-radio-button>
          <zwe-radio-button value="3" label="Month"></zwe-radio-button>
        </zwe-radio-group>
      </div>`;
    await settle();
  }

  const resize = async (width: string) => {
    root.querySelector('div')!.style.width = width;
    await settle();
  };

  it('are in a row with a gap, and wrap', async () => {
    await mountButtons('variant="buttons"', '600px');
    const [day, week] = options().map(surface);
    expect(week.top).toBe(day.top);
    expect(week.left - day.right).toBeCloseTo(8);
    expect(week.height).toBe(day.height);
    await resize('200px');
    expect(shapes()).toEqual(['single', 'single', 'single']);
    expect(surface(options()[2]).top).toBeGreaterThan(day.bottom);
  });

  it('are as high as .zwe-button, also when they are small', async () => {
    await mountButtons('variant="buttons"', '600px');
    root
      .querySelector('div')!
      .insertAdjacentHTML(
        'beforeend',
        '<button class="zwe-button --secondary">Day</button>',
      );
    const button = root.querySelector('button')!;
    const height = () => button.getBoundingClientRect().height;
    const normal = surface(options()[0]);
    expect(normal.height).toBeCloseTo(height(), 1);
    button.classList.add('--small');
    group().variant = 'small-buttons';
    await settle();
    const small = surface(options()[0]);
    expect(small.height).toBeCloseTo(height(), 1);
    expect(small.height).toBeLessThan(normal.height);
    await userEvent.click(options()[0]);
    expect(surface(options()[0]).width).toBe(small.width);
  });

  it('have no gap when they are merged', async () => {
    await mountButtons('variant="merged-buttons"', '600px');
    const [day, week, month] = options().map(surface);
    expect(week.left).toBeCloseTo(day.right);
    expect(month.left).toBeCloseTo(week.right);
    expect(shapes()).toEqual(['row-first', 'row-middle', 'row-last']);
  });

  it.each(['', 'display: flex; align-items: start; flex-direction: column'])(
    'stack when they are merged and there is no room for a row: %s',
    async style => {
      await mountButtons('variant="merged-buttons"', '120px');
      root.querySelector('div')!.style.cssText += style;
      await settle();
      expect(shapes()).toEqual([
        'column-first',
        'column-middle',
        'column-last',
      ]);
      const [day, week] = options().map(surface);
      expect(week.top).toBeCloseTo(day.bottom);
      expect(week.width).toBe(day.width);
      expect(group().scrollWidth).toBeLessThanOrEqual(120);
      await resize('600px');
      expect(shapes()).toEqual(['row-first', 'row-middle', 'row-last']);
    },
  );

  it('stay in a row when the group is as wide as its content', async () => {
    await mountButtons('variant="merged-buttons"', '600px');
    root.querySelector('div')!.style.display = 'flex';

    // Different sizes give widths with different fractions of a pixel.
    for (const size of [13, 14.3, 15.1, 16, 16.7, 17.9]) {
      group().style.fontSize = `${size}px`;
      const seen = new Set<string | undefined>();

      for (let frame = 0; frame < 6; frame++) {
        await new Promise(requestAnimationFrame);
        seen.add(shapes()[0]);
      }

      expect([...seen]).toEqual(['row-first']);
    }
  });

  it('always stack with orientation="column"', async () => {
    await mountButtons(
      'variant="merged-buttons" orientation="column"',
      '600px',
    );
    expect(shapes()[0]).toBe('column-first');
    group().orientation = undefined;
    await settle();
    expect(shapes()[0]).toBe('row-first');
    group().variant = 'default';
    await settle();
    expect(shapes()[0]).toBeUndefined();
  });

  it('keep their width when they are chosen', async () => {
    await mountButtons('variant="buttons"', '600px');
    const { width } = surface(options()[1]);
    await userEvent.click(options()[1]);
    expect(group().value).toEqual('2');
    expect(surface(options()[1]).width).toBe(width);
  });

  it('are chosen with the arrow keys', async () => {
    await mountButtons('variant="merged-buttons"', '600px');
    options()[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(group().value).toBe('2');
  });
});
