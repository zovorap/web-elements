import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/resizable-panels/resizable-panel/resizable-panel';
import '@components/resizable-panels/resizable-panels';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 60));

// With dividers of 10 pixels, three panels share 600 of these.
const WIDTH = 620;
const KEYBOARD = 'has-keyboard-resizing';
const THREE = '<zwe-resizable-panel></zwe-resizable-panel>'.repeat(3);

const panelsWith = (...attributes: string[]) =>
  attributes
    .map(each => `<zwe-resizable-panel ${each}></zwe-resizable-panel>`)
    .join('');

async function mount(content = THREE, attributes = '', width = WIDTH) {
  root.innerHTML = `
    <div style="inline-size: ${width}px; block-size: 320px; --zwe-resizable-panels-divider-size: 10px">
      <zwe-resizable-panels ${attributes}>${content}</zwe-resizable-panels>
    </div>`;
  await settle();
  const el = root.querySelector('zwe-resizable-panels')!;
  const panels = () => [
    ...el.querySelectorAll<HTMLZweResizablePanelElement>(
      ':scope > zwe-resizable-panel',
    ),
  ];
  const log: string[][] = [];
  el.addEventListener('zweResize', event => log.push(event.detail.sizes));

  const measure = (side: 'width' | 'height') =>
    panels().map(panel =>
      Math.round(
        panel.shadowRoot!.querySelector('.content')!.getBoundingClientRect()[
          side
        ],
      ),
    );

  return {
    el,
    log,
    panels,
    box: el.parentElement!,
    widths: () => measure('width'),
    heights: () => measure('height'),
    divider: (index: number) =>
      panels()[index].shadowRoot!.querySelector<HTMLElement>('.divider')!,
  };
}

function fire(
  divider: HTMLElement,
  name: string,
  x: number,
  y = 0,
  pointerType = 'mouse',
) {
  // Only a real pointer can be captured.
  divider.setPointerCapture = () => {};
  divider.dispatchEvent(
    new PointerEvent(name, {
      bubbles: true,
      composed: true,
      pointerType,
      clientX: x,
      clientY: y,
    }),
  );
}

async function drag(
  divider: HTMLElement,
  x: number,
  y = 0,
  pointerType = 'mouse',
) {
  fire(divider, 'pointerdown', 0, 0, pointerType);
  fire(divider, 'pointermove', x, y, pointerType);
  fire(divider, 'lostpointercapture', x, y, pointerType);
  // Does nothing anymore.
  fire(divider, 'pointermove', 999, 999, pointerType);
  await settle();
}

async function press(divider: HTMLElement, keys: string) {
  divider.focus();
  await userEvent.keyboard(keys);
  await settle();
}

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('markup', () => {
  it('matches the snapshot', async () => {
    const { el } = await mount();
    expect(el).toMatchSnapshot();
  });

  it('matches the snapshot with the keyboard', async () => {
    const { el } = await mount(THREE, KEYBOARD);
    expect(el).toMatchSnapshot();
  });

  // A private method with the name of a browser one would replace it in the npm build.
  it('keeps what the browser gives every element', async () => {
    const { el, panels } = await mount();

    for (const element of [el, panels()[0]]) {
      const own = [
        ...Object.getOwnPropertyNames(element),
        ...Object.getOwnPropertyNames(Object.getPrototypeOf(element)),
      ];

      expect(
        own.filter(
          name => name !== 'constructor' && name in HTMLElement.prototype,
        ),
      ).toEqual([]);
    }
  });
});

describe('sizes', () => {
  it.each([
    ['none', ['', '', ''], [200, 200, 200]],
    ['percentages', ['size="50%"', '', 'size="20%"'], [300, 180, 120]],
    ['a fixed one', ['size="100px"', '', 'size="50%"'], [100, 250, 250]],
    ['a smallest one', ['', 'min-size="50%"', ''], [145, 310, 145]],
    ['without a unit', ['size="100"', 'max-size="200"', ''], [100, 200, 300]],
    ['a largest one', ['', 'max-size="100px"', ''], [250, 100, 250]],
  ])('can be: %s', async (_, attributes, expected) => {
    const { widths } = await mount(panelsWith(...attributes));
    expect(widths()).toEqual(expected);
  });

  it('follow the room, except for fixed ones', async () => {
    const { box, widths } = await mount(panelsWith('size="100px"', '', ''));
    box.style.inlineSize = '820px';
    expect(widths()).toEqual([100, 350, 350]);
  });

  it('do not depend on a reset in the page', async () => {
    const { widths, el } = await mount();
    el.insertAdjacentHTML(
      'beforebegin',
      '<style>* { box-sizing: border-box; min-width: 0; padding: 0; margin: 0 }</style>',
    );
    expect(widths()).toEqual([200, 200, 200]);
  });

  it('forget a limit that is replaced by something invalid', async () => {
    const { panels, widths } = await mount();
    panels()[0].maxSize = '100px';
    await settle();
    expect(widths()).toEqual([100, 250, 250]);
    panels()[0].maxSize = 'wide';
    await settle();
    expect(widths()).toEqual([200, 200, 200]);
  });

  it('can change from code, without an event', async () => {
    const { panels, widths, log } = await mount();
    panels()[0].size = '300px';
    await settle();
    expect([widths(), log]).toEqual([[300, 150, 150], []]);
  });
});

describe('dragging', () => {
  it.each(['mouse', 'touch', 'pen'])('works with: %s', async type => {
    const { divider, widths, log } = await mount();
    await drag(divider(0), 60, 0, type);
    expect(widths()).toEqual([260, 140, 200]);
    expect(log).toEqual([['43.333%', '23.333%', '33.333%']]);
  });

  it('pushes the next panel, and gives the room back on the way back', async () => {
    const { divider, widths } = await mount();
    fire(divider(0), 'pointerdown', 0);
    fire(divider(0), 'pointermove', 200);
    await settle();
    expect(widths()).toEqual([400, 80, 120]);
    fire(divider(0), 'pointermove', 50);
    await settle();
    expect(widths()).toEqual([250, 150, 200]);
    fire(divider(0), 'lostpointercapture', 50);
  });

  it('stops at the limits', async () => {
    const { divider, widths } = await mount(
      panelsWith('max-size="250px"', 'min-size="25%"', ''),
    );
    await drag(divider(0), 500);
    expect(widths()).toEqual([250, 155, 195]);
  });

  it('keeps a fixed panel fixed', async () => {
    const { divider, panels, widths, box } = await mount(
      panelsWith('size="100px"', '', ''),
    );
    await drag(divider(0), 50);
    expect(panels().map(panel => panel.size)).toEqual([
      '150px',
      '44.444%',
      '55.556%',
    ]);
    box.style.inlineSize = '820px';
    expect(widths()[0]).toBe(150);
  });

  it('tells nothing when nothing changed, and ignores the right button', async () => {
    const { divider, widths, log } = await mount();
    await drag(divider(0), 0);
    divider(0).dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 2,
      }),
    );
    fire(divider(0), 'pointermove', 60);
    await settle();
    expect(widths()).toEqual([200, 200, 200]);
    expect(log.flat().filter(size => size !== '33.333%')).toEqual([]);
  });

  it('follows right-to-left text', async () => {
    const { divider, widths } = await mount(THREE, 'dir="rtl"');
    await drag(divider(0), -60);
    expect(widths()).toEqual([260, 140, 200]);
  });

  it('works below each other', async () => {
    const { divider, heights } = await mount(THREE, 'orientation="column"');
    expect(heights()).toEqual([100, 100, 100]);
    await drag(divider(1), 50, -20);
    expect(heights()).toEqual([100, 80, 120]);
  });

  it('only moves the panels that the divider belongs to', async () => {
    const { el, widths, log } = await mount(
      `<zwe-resizable-panel></zwe-resizable-panel>
       <zwe-resizable-panel><zwe-resizable-panels stack-below="0">${panelsWith('', '')}</zwe-resizable-panels></zwe-resizable-panel>`,
    );
    const inner = el.querySelector(
      ':scope zwe-resizable-panels zwe-resizable-panel',
    )!;
    const before = widths();
    const width = inner.clientWidth;
    await drag(inner.shadowRoot!.querySelector<HTMLElement>('.divider')!, 30);
    expect(inner.clientWidth).toBe(width + 30);
    expect([widths(), log]).toEqual([before, []]);
  });
});

describe('a double-click', () => {
  it('brings back the sizes from the page', async () => {
    const { divider, widths, panels, log } = await mount(
      panelsWith('size="50%"', '', ''),
    );
    await drag(divider(0), 60);
    await drag(divider(1), -20);
    await userEvent.dblClick(divider(1));
    await settle();
    expect(widths()).toEqual([300, 150, 150]);
    expect(panels().map(panel => panel.size)).toEqual([
      '50%',
      undefined,
      undefined,
    ]);
    expect(log.at(-1)).toEqual(['50%', '', '']);
  });
});

describe('the keyboard', () => {
  it.each([
    ['{ArrowRight}', [216, 184, 200]],
    ['{ArrowLeft}', [184, 216, 200]],
    ['{End}', [440, 80, 80]],
    ['{Home}', [80, 320, 200]],
    ['{ArrowDown}', [200, 200, 200]],
  ])('moves a divider with %s', async (keys, expected) => {
    const { divider, widths } = await mount(THREE, KEYBOARD);
    await press(divider(0), keys);
    expect(widths()).toEqual(expected);
  });

  it('follows right-to-left text', async () => {
    const { divider, widths } = await mount(THREE, `dir="rtl" ${KEYBOARD}`);
    await press(divider(0), '{ArrowLeft}');
    expect(widths()).toEqual([216, 184, 200]);
  });

  it('does nothing inside the content', async () => {
    const { widths } = await mount(
      '<zwe-resizable-panel><input></zwe-resizable-panel><zwe-resizable-panel></zwe-resizable-panel>',
      KEYBOARD,
    );
    const before = widths();
    root.querySelector('input')!.focus();
    await userEvent.keyboard('{ArrowRight}{End}');
    await settle();
    expect(widths()).toEqual(before);
  });

  it('reaches each divider after the content before it', async () => {
    const { el } = await mount(
      '<zwe-resizable-panel><button>A</button></zwe-resizable-panel><zwe-resizable-panel><button>B</button></zwe-resizable-panel>',
      KEYBOARD,
    );
    const order: string[] = [];
    el.querySelector('button')!.focus();

    for (let i = 0; i < 3; i++) {
      const focused = document.activeElement!;
      order.push(
        focused.shadowRoot?.activeElement?.className ?? focused.textContent!,
      );
      await userEvent.keyboard('{Tab}');
    }

    expect(order).toEqual(['A', 'divider', 'B']);
  });

  it('skips the dividers by default', async () => {
    const { divider, widths } = await mount(
      '<zwe-resizable-panel><button>A</button></zwe-resizable-panel><zwe-resizable-panel><button>B</button></zwe-resizable-panel>',
    );
    const before = widths();
    const [first, second] = root.querySelectorAll('button');
    first.focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(second);
    divider(0).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        composed: true,
      }),
    );
    await settle();
    expect(widths()).toEqual(before);
  });

  it('can be turned on and off later', async () => {
    const { el, divider, widths } = await mount();
    el.hasKeyboardResizing = true;
    await settle();
    await press(divider(0), '{ArrowRight}');
    expect(widths()).toEqual([216, 184, 200]);
    el.hasKeyboardResizing = false;
    await settle();
    await userEvent.keyboard('{ArrowRight}');
    await settle();
    expect(divider(0).hasAttribute('tabindex')).toBe(false);
    expect(widths()).toEqual([216, 184, 200]);
  });
});

describe('the focus', () => {
  const INPUT_BEFORE = `<zwe-resizable-panel><input></zwe-resizable-panel>${panelsWith('', '')}`;

  it.each(['click', 'dblClick', 'dragAndDrop'] as const)(
    'stays where it was after: %s',
    async action => {
      const { divider, widths, panels } = await mount(INPUT_BEFORE, KEYBOARD);
      const input = root.querySelector('input')!;
      input.focus();

      if (action === 'dragAndDrop') {
        await userEvent.dragAndDrop(divider(0), panels()[1]);
      } else {
        await userEvent[action](divider(0));
      }

      await settle();
      expect(document.activeElement).toBe(input);
      const after = widths();
      // Only a real drag moves the divider, and then the keyboard must not.
      expect(after[0] !== 200).toBe(action === 'dragAndDrop');
      await userEvent.keyboard('{ArrowRight}');
      await settle();
      expect(widths()).toEqual(after);
    },
  );

  it('does not go to a divider when nothing had it', async () => {
    const { divider } = await mount(THREE, KEYBOARD);
    await userEvent.click(divider(0));
    expect(document.activeElement).toBe(document.body);
  });

  it('still goes to the content that people click', async () => {
    await mount(INPUT_BEFORE, KEYBOARD);
    await userEvent.click(root.querySelector('input')!);
    expect(document.activeElement).toBe(root.querySelector('input'));
  });

  it('stays on a divider that people reached with the keyboard', async () => {
    const { divider, widths } = await mount(INPUT_BEFORE, KEYBOARD);
    root.querySelector('input')!.focus();
    await userEvent.keyboard('{Tab}');
    await userEvent.click(divider(0));
    await userEvent.keyboard('{ArrowRight}');
    await settle();
    expect(widths()).toEqual([216, 184, 200]);
  });
});

describe('the line', () => {
  it.each([
    ['in a row', ''],
    ['in a column', 'orientation="column"'],
    ['in right-to-left text', 'dir="rtl"'],
    ['while stacked', 'stack-below="900"'],
  ])('touches the panels on both sides, %s', async (_, attributes) => {
    const { box, panels, divider } = await mount(THREE, attributes);
    box.style.removeProperty('--zwe-resizable-panels-divider-size');
    await settle();
    const [before, after] = panels().map(panel =>
      panel.shadowRoot!.querySelector('.content')!.getBoundingClientRect(),
    );
    const line = divider(0).getBoundingClientRect();
    const isRow = line.height > line.width;
    const isReversed = attributes.includes('rtl');
    const [first, second] = isReversed ? [after, before] : [before, after];

    const [thickness, start, end] = isRow
      ? [line.width, line.left - first.right, second.left - line.right]
      : [line.height, line.top - first.bottom, second.top - line.bottom];

    expect(thickness * devicePixelRatio).toBeCloseTo(
      Math.round(devicePixelRatio),
      1,
    );
    expect(start).toBeCloseTo(0, 1);
    expect(end).toBeCloseTo(0, 1);
  });

  it.each([
    ['in a row', ''],
    ['in a column', 'orientation="column"'],
    ['in right-to-left text', 'dir="rtl"'],
  ])(
    'can be grabbed next to it, and leaves room for a scrollbar, %s',
    async (_, attributes) => {
      const { box, divider, panels } = await mount(THREE, attributes);
      box.style.removeProperty('--zwe-resizable-panels-divider-size');
      await settle();
      // Nothing is found outside the visible part of the page.
      divider(0).scrollIntoView({ block: 'center', inline: 'center' });
      const line = divider(0).getBoundingClientRect();

      // Negative is on the side of the panel before the line, where its scrollbar is.
      const isDividerAt = (distance: number) => {
        const isAfter = distance > 0;
        const way = attributes.includes('rtl') ? -1 : 1;
        const edge = isAfter === way > 0 ? line.right : line.left;

        const [x, y] = attributes.includes('column')
          ? [
              line.left + line.width / 2,
              (isAfter ? line.bottom : line.top) + distance,
            ]
          : [edge + way * distance, line.top + 20];

        return panels()[0].shadowRoot!.elementFromPoint(x, y) === divider(0);
      };

      expect([-3, 7].map(isDividerAt)).toEqual([true, true]);
      expect([-5, 9].map(isDividerAt)).toEqual([false, false]);
    },
  );
});

describe('the handle', () => {
  it.each(['row', 'column'])(
    'is in the middle of the line at every position, in a %s',
    async orientation => {
      const { panels, divider } = await mount(
        THREE,
        `orientation="${orientation}"`,
      );
      const isColumn = orientation === 'column';

      for (const size of ['100px', '100.3px', '100.5px', '100.8px']) {
        panels()[0].size = size;
        await settle();
        const box = divider(0).getBoundingClientRect();
        const handle = divider(0).firstElementChild!.getBoundingClientRect();
        const line = getComputedStyle(divider(0), '::before');
        const toPixels = (value: number) => value * devicePixelRatio;
        const [thickness, start, edge, end] = isColumn
          ? [
              line.blockSize,
              box.top + Number.parseFloat(line.insetBlockStart),
              handle.top,
              handle.bottom,
            ]
          : [
              line.inlineSize,
              box.left + Number.parseFloat(line.insetInlineStart),
              handle.left,
              handle.right,
            ];
        const before = toPixels(start - edge);
        const after = toPixels(end - start - Number.parseFloat(thickness));
        // Whole pixels of the screen, and as many on both sides.
        expect(before).toBeCloseTo(Math.round(before), 1);
        expect(after).toBeCloseTo(before, 1);
      }
    },
  );
});

describe('screen readers', () => {
  it('get the name of a divider and where it is', async () => {
    const { divider } = await mount(
      panelsWith('label="Folders"', '', ''),
      KEYBOARD,
    );
    const read = () =>
      ['label', 'orientation', 'valuenow', 'valuemin', 'valuemax'].map(name =>
        divider(0).getAttribute(`aria-${name}`),
      );
    expect(read()).toEqual(['Resize Folders', 'vertical', '33', '13', '73']);
    await drag(divider(0), 60);
    expect(read()[2]).toBe('43');
    expect(divider(1).getAttribute('aria-label')).toBe('Resize');
  });

  it('only get a line when the keyboard can not move it', async () => {
    const { divider } = await mount(panelsWith('label="Folders"', '', ''));
    expect(divider(0).getAttributeNames().sort()).toEqual([
      'aria-orientation',
      'class',
      'part',
      'role',
    ]);
  });
});

describe('too little room', () => {
  it.each([
    ['below the limit', 470, '', true],
    ['above the limit', 490, '', false],
    ['below its own limit', 590, 'stack-below="600"', true],
    ['without a limit', 300, 'stack-below="0"', false],
    ['when the smallest sizes do not fit', 255, 'stack-below="0"', true],
  ])('stacks the panels %s', async (_, width, attributes, isStacked) => {
    const { panels, el, box } = await mount(THREE, attributes, width);
    const tops = new Set(
      panels().map(panel => panel.getBoundingClientRect().top),
    );
    expect(tops.size).toBe(isStacked ? 3 : 1);
    expect(el.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  });

  it('can not be resized while stacked, and comes back with its sizes', async () => {
    const { box, divider, widths, log } = await mount(THREE, KEYBOARD);
    await drag(divider(0), 60);
    box.style.inlineSize = '300px';
    await settle();
    expect(divider(0).hasAttribute('tabindex')).toBe(false);
    await drag(divider(0), 60);
    expect(log).toHaveLength(1);
    box.style.inlineSize = `${WIDTH}px`;
    await settle();
    expect(widths()).toEqual([260, 140, 200]);
  });

  it('never stacks a column', async () => {
    const { divider } = await mount(
      THREE,
      `orientation="column" ${KEYBOARD}`,
      200,
    );
    expect(divider(0).tabIndex).toBe(0);
  });
});

describe('changes from code', () => {
  it('gives the room of a hidden panel to the others', async () => {
    const { panels, widths, divider } = await mount();
    panels()[2].hidden = true;
    await settle();
    expect(widths()).toEqual([305, 305, 0]);
    expect(divider(1)).toBeNull();
    panels()[2].hidden = false;
    await settle();
    expect(widths()).toEqual([200, 200, 200]);
  });

  it('follows panels that are added and removed', async () => {
    const { el, panels, widths } = await mount();
    panels()[0].remove();
    await settle();
    expect(widths()).toEqual([305, 305]);
    el.insertAdjacentHTML('beforeend', THREE);
    await settle();
    expect(widths()).toEqual([116, 116, 116, 116, 116]);
  });

  it('still works after moving to another place', async () => {
    const { el, box, divider, widths } = await mount(THREE, KEYBOARD);
    el.remove();
    box.append(el);
    await settle();
    await drag(divider(0), 60);
    expect(widths()).toEqual([260, 140, 200]);
    box.style.inlineSize = '300px';
    await settle();
    expect(divider(0).hasAttribute('tabindex')).toBe(false);
  });
});
