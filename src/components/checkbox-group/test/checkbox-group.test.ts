import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@styles/styles.scss';
import '@components/checkbox-group/checkbox-group';
import '@components/checkbox/checkbox';
import '@components/icon/icon';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));
const box = (id: string) =>
  root.querySelector<HTMLZweCheckboxElement>(`#${id}`)!;
const group = () => root.querySelector('zwe-checkbox-group')!;
const selectAll = () => group().shadowRoot!.querySelector('zwe-checkbox')!;
const form = () => root.querySelector('form')!;
const sent = () => [...new FormData(form())];

async function mount(attributes = '') {
  root.innerHTML = `
    <form>
      <zwe-checkbox-group label="Toppings" name="topping" ${attributes}>
        <zwe-checkbox id="a" value="a" label="A" is-checked></zwe-checkbox>
        <zwe-checkbox id="b" value="b" label="B"></zwe-checkbox>
        <div><zwe-checkbox id="c" value="c" label="C"></zwe-checkbox></div>
      </zwe-checkbox-group>
    </form>`;
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it.each([
    ['default', ''],
    ['row with select all', 'orientation="row" select-all-label="All"'],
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

describe('value', () => {
  it('starts with the checked boxes and follows clicks', async () => {
    await mount();
    const log = vi.fn();
    group().addEventListener('zweChange', e =>
      log((e as CustomEvent).detail.value),
    );
    expect(group().value).toEqual(['a']);
    await userEvent.click(box('c'));
    expect(group().value).toEqual(['a', 'c']);
    await userEvent.click(box('a'));
    expect(group().value).toEqual(['c']);
    expect(log.mock.calls).toEqual([[['a', 'c']], [['c']]]);
  });

  it('checks the boxes when it is set from code', async () => {
    await mount();
    group().value = ['b', 'c'];
    expect(box('a').isChecked).toBe(false);
    expect(box('b').isChecked).toBe(true);
    await settle();
    expect(group().value).toEqual(['b', 'c']);
  });

  it('follows boxes that are changed from code', async () => {
    await mount();
    box('b').isChecked = true;
    box('a').isChecked = false;
    await settle();
    expect(group().value).toEqual(['b']);
  });

  it('applies to boxes that are added later', async () => {
    await mount();
    group().value = ['a', 'd'];
    await settle();
    group().insertAdjacentHTML(
      'beforeend',
      '<zwe-checkbox id="d" value="d"></zwe-checkbox><zwe-checkbox id="e" value="e" is-checked></zwe-checkbox>',
    );
    await settle();
    expect(box('d').isChecked).toBe(true);
    expect(group().value).toEqual(['a', 'd', 'e']);
  });
});

describe('select all', () => {
  it('shows whether all, some or none are checked', async () => {
    await mount('select-all-label="All"');
    expect(selectAll().isIndeterminate).toBe(true);
    group().value = ['a', 'b', 'c'];
    await settle();
    expect(selectAll().isIndeterminate).toBe(false);
    expect(selectAll().isChecked).toBe(true);
    group().value = [];
    await settle();
    expect(selectAll().isChecked).toBe(false);
  });

  it('is the only box that can be indeterminate', async () => {
    await mount('select-all-label="All"');
    box('b').isIndeterminate = true;
    await settle();
    const isPartial = (checkbox: HTMLElement) =>
      checkbox.shadowRoot!.querySelector('input')!.indeterminate;
    expect(isPartial(selectAll())).toBe(true);
    expect(isPartial(box('b'))).toBe(false);
    expect(box('b').shadowRoot!.querySelector('.--partial')).toBeNull();
    await userEvent.click(box('b'));
    expect(group().value).toEqual(['a', 'b']);
  });

  it.each(['column', 'row'])(
    'is above the indented options: %s',
    async orientation => {
      await mount(`select-all-label="All" orientation="${orientation}"`);
      const all = selectAll().getBoundingClientRect();
      const first = box('a').getBoundingClientRect();
      expect(first.top).toBeGreaterThanOrEqual(all.bottom);
      expect(first.left - all.left).toBe(28);
    },
  );

  it('checks and unchecks all boxes, except disabled ones', async () => {
    await mount('select-all-label="All"');
    box('b').isDisabled = true;
    await settle();
    const log = vi.fn();
    group().addEventListener('zweChange', e =>
      log((e as CustomEvent).detail.value),
    );
    await userEvent.click(selectAll());
    await settle();
    expect(selectAll().isChecked).toBe(true);
    await userEvent.click(selectAll());
    expect(log.mock.calls).toEqual([[['a', 'c']], [[]]]);
  });
});

describe('tab order', () => {
  it.each([
    ['', ['before', 'group', 'one', 'two', 'after']],
    ['tabindex="-1"', ['before', 'after']],
    ['tabindex="2"', ['group', 'one', 'two', 'before', 'after']],
  ])('follows the standard attribute: %s', async (attributes, order) => {
    root.innerHTML = `
      <input id="start" tabindex="1">
      <input id="before">
      <zwe-checkbox-group id="group" select-all-label="All" ${attributes}>
        <zwe-checkbox id="one" value="1"></zwe-checkbox>
        <zwe-checkbox id="two" value="2"></zwe-checkbox>
      </zwe-checkbox-group>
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
  it('sends one entry for every checked box that is not disabled', async () => {
    await mount();
    group().value = ['a', 'c'];
    expect(sent()).toEqual([
      ['topping', 'a'],
      ['topping', 'c'],
    ]);
    box('a').isDisabled = true;
    await settle();
    expect(sent()).toEqual([['topping', 'c']]);
    group().isDisabled = true;
    expect(sent()).toEqual([]);
  });

  it('goes back to its first state on reset', async () => {
    await mount();
    await userEvent.click(box('b'));
    form().reset();
    await settle();
    expect(group().value).toEqual(['a']);
    expect(box('b').isChecked).toBe(false);
  });

  it('asks for at least one when it is required', async () => {
    await mount('is-required');
    expect(form().checkValidity()).toBe(true);
    group().value = [];
    expect(form().checkValidity()).toBe(false);
    form().reportValidity();
    expect(document.activeElement).toBe(box('a'));
  });
});

it.each(['default', 'buttons'] as const)(
  'has all labels after their boxes: %s',
  async variant => {
    await mount(`variant="${variant}"`);
    const label = () => box('a').shadowRoot!.querySelector('label')!;
    const before = label().className;
    box('a').labelPosition = 'start';
    await settle();
    expect(label().className).toBe(before);
  },
);

describe('buttons', () => {
  const options = () => [
    ...root.querySelectorAll<HTMLZweCheckboxElement>('zwe-checkbox'),
  ];
  const surface = (option: HTMLElement) =>
    option.shadowRoot!.querySelector('.box')!.getBoundingClientRect();
  const shapes = () => options().map(option => option.buttonShape);

  async function mountButtons(attributes: string, width: string) {
    root.innerHTML = `
      <div style="width: ${width}">
        <zwe-checkbox-group label="View" ${attributes}>
          <zwe-checkbox value="1" label="Day"></zwe-checkbox>
          <zwe-checkbox value="2" label="Week"></zwe-checkbox>
          <zwe-checkbox value="3" label="Month"></zwe-checkbox>
        </zwe-checkbox-group>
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
    expect(group().value).toEqual(['2']);
    expect(surface(options()[1]).width).toBe(width);
  });

  it('start with "select all"', async () => {
    await mountButtons(
      'variant="merged-buttons" select-all-label="All"',
      '600px',
    );
    expect(selectAll().buttonShape).toBe('row-first');
    expect(shapes()).toEqual(['row-middle', 'row-middle', 'row-last']);
    expect(surface(options()[0]).left).toBeCloseTo(surface(selectAll()).right);
    await userEvent.click(selectAll());
    expect(group().value).toEqual(['1', '2', '3']);
    await userEvent.click(options()[0]);
    expect(selectAll().isIndeterminate).toBe(true);
    options()[0].blur();
    group().focus();
    expect(group().shadowRoot!.activeElement).toBe(selectAll());
  });
});
