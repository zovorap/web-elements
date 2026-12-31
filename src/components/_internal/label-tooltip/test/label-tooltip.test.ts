import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/calendar/calendar';
import '@components/checkbox/checkbox';
import '@components/checkbox-group/checkbox-group';
import '@components/datepicker/datepicker';
import '@components/icon/icon';
import '@components/input/input';
import '@components/multiselect/multiselect';
import '@components/radio-group/radio-group';
import '@components/radio-group/radio-button/radio-button';
import '@components/select/select';
import '@components/textarea/textarea';
import '@components/toggle/toggle';
import '@components/tooltip/tooltip';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { readFocused } from '@utils/test/read-focused';

type Field = HTMLElement & {
  tooltip?: string | LabelTooltipOptions;
  isChecked?: boolean;
};

const root = document.createElement('main');
/** Something without a tooltip, to move the mouse to. */
const away = document.createElement('button');
const settle = () => new Promise(resolve => setTimeout(resolve, 60));

const OPTION = '<option value="1">One</option>';
const CHECKBOX = '<zwe-checkbox value="1" label="One"></zwe-checkbox>';

const RADIO_BUTTON =
  '<zwe-radio-button value="1" label="One"></zwe-radio-button>';

const TAGS = [
  ['zwe-input', ''],
  ['zwe-textarea', ''],
  ['zwe-select', OPTION],
  ['zwe-multiselect', OPTION],
  ['zwe-datepicker', ''],
  ['zwe-checkbox', ''],
  ['zwe-toggle', ''],
  ['zwe-checkbox-group', CHECKBOX],
  ['zwe-radio-group', RADIO_BUTTON],
];

/** The elements that can have a label with other tags in it, and the slot for that. */
const RICH_LABELS = [
  ['zwe-input', ''],
  ['zwe-textarea', ''],
  ['zwe-select', 'slot="label"'],
  ['zwe-multiselect', 'slot="label"'],
  ['zwe-datepicker', ''],
  ['zwe-checkbox', ''],
  ['zwe-toggle', ''],
];

const tooltipOf = (field: Element) =>
  field.shadowRoot!.querySelector('zwe-tooltip');

const iconOf = (field: Element) =>
  tooltipOf(field)!.shadowRoot!.querySelector<HTMLElement>('zwe-icon')!;

const ownIconOf = (field: Element) =>
  field.querySelector<HTMLElement>(':scope > [slot="tooltip-icon"]');

const labelOf = (field: Element) =>
  field.shadowRoot!.querySelector<HTMLElement>('.label')!;

const isShown = (field: Element) =>
  tooltipOf(field)!
    .shadowRoot!.querySelector('.tooltip')!
    .matches(':popover-open');

async function mount(html: string) {
  root.innerHTML = html;
  await settle();

  return root.firstElementChild as Field;
}

const mountTag = (
  tag: string,
  content = '',
  attributes = 'label="Name" tooltip="Help"',
) => mount(`<${tag} ${attributes}>${content}</${tag}>`);

beforeEach(async () => {
  root.style.cssText = '--zwe-duration: 0s; padding: 100px';
  away.style.cssText = 'position: fixed; right: 0; bottom: 0';
  document.body.append(root, away);
  await userEvent.hover(away);
});

afterEach(() => {
  root.replaceChildren();
  root.remove();
  away.remove();
});

describe.each(TAGS)('%s', (tag, content) => {
  it('matches the snapshot', async () => {
    expect(await mountTag(tag, content)).toMatchSnapshot();
  });

  it('only has an icon while there is a tooltip', async () => {
    const field = await mountTag(tag, content, 'label="Name"');
    expect(tooltipOf(field)).toBeNull();
    field.tooltip = 'Help';
    await settle();
    expect(iconOf(field).getAttribute('aria-label')).toBe('Help');
    field.tooltip = 'More help';
    await settle();
    expect(iconOf(field).getAttribute('aria-label')).toBe('More help');
    field.tooltip = '';
    await settle();
    expect(tooltipOf(field)).toBeNull();
    expect(labelOf(field).textContent).toContain('Name');
  });

  it('has the icon right after the label, in the accent color', async () => {
    root.style.setProperty('--zwe-color-accent', 'rgb(1, 2, 3)');
    const field = await mountTag(tag, content);
    const label = labelOf(field).getBoundingClientRect();
    const icon = iconOf(field).getBoundingClientRect();
    expect(icon.left - label.right).toBeGreaterThanOrEqual(0);
    expect(icon.left - label.right).toBeLessThan(12);
    expect(icon.top).toBeGreaterThanOrEqual(label.top - 1);
    expect(icon.bottom).toBeLessThanOrEqual(label.bottom + 1);
    expect(getComputedStyle(iconOf(field)).color).toBe('rgb(1, 2, 3)');
  });

  it.each([
    ['the question mark', 'Help'],
    ['an own icon', { content: 'Help', icon: '<zwe-icon name="info">' }],
  ])(
    'is larger than the text, but not the line: %s',
    async (_name, tooltip) => {
      const field = await mountTag(tag, content);
      field.tooltip = undefined;
      await settle();
      const { height } = field.getBoundingClientRect();
      field.tooltip = tooltip;
      await settle();
      const fontSize = Number.parseFloat(
        getComputedStyle(tooltipOf(field)!).fontSize,
      );
      const icon = (ownIconOf(field) ?? iconOf(field)).getBoundingClientRect();
      expect(icon.width).toBeCloseTo(fontSize * 1.25, 1);
      expect(icon.height).toBeCloseTo(fontSize * 1.25, 1);
      expect(field.getBoundingClientRect().height).toBeCloseTo(height, 1);
    },
  );

  it('does nothing but show the text with a click on the icon', async () => {
    const field = await mountTag(tag, content);
    const log = vi.fn();
    field.addEventListener('zweChange', log);
    await userEvent.click(iconOf(field));
    await vi.waitFor(() => expect(isShown(field)).toBe(true));
    expect(document.activeElement).toBe(document.body);
    expect(log).not.toHaveBeenCalled();
    expect(
      field.shadowRoot!.querySelector('[aria-expanded="true"]'),
    ).toBeNull();
    // Next to the icon itself, but still in the area for a tap.
    await userEvent.click(tooltipOf(field)!, { position: { x: 2, y: 2 } });
    expect(document.activeElement).toBe(document.body);
    expect(log).not.toHaveBeenCalled();
  });

  it('gives the focus from code to the field and not to the icon', async () => {
    const field = await mountTag(tag, content);
    field.focus();
    await settle();
    expect(document.activeElement).not.toBe(document.body);
    expect(field.shadowRoot!.activeElement).not.toBe(tooltipOf(field));
  });

  it('is a stop of its own for the Tab key, with its text as the name', async () => {
    const field = await mountTag(tag, content);
    // A checkbox and a toggle come before their label.
    const isAfter = ['zwe-checkbox', 'zwe-toggle'].includes(tag);
    await userEvent.keyboard(isAfter ? '{Tab}{Tab}' : '{Tab}');
    await settle();
    expect(field.shadowRoot!.activeElement).toBe(tooltipOf(field));
    expect(isShown(field)).toBe(true);
    expect((await readFocused()).name).toBe('Help');
    await userEvent.keyboard(isAfter ? '{Shift>}{Tab}{/Shift}' : '{Tab}');
    await settle();
    expect(isShown(field)).toBe(false);
    expect(field.contains(document.activeElement)).toBe(true);
    expect(field.shadowRoot!.activeElement).not.toBe(tooltipOf(field));
  });

  it('lets people go to a link in the content', async () => {
    const field = await mountTag(
      tag,
      content,
      `label="Name" tooltip="Help <a href='#x'>here</a><script></script>"`,
    );

    const html = tooltipOf(field)!.querySelector('.zwe-html')!;
    expect(html.innerHTML).toBe('Help <a href="#x">here</a>');
    iconOf(field).focus();
    expect((await readFocused()).name).toBe('Help here');
    await userEvent.keyboard('{Tab}');
    await settle();
    expect(field.shadowRoot!.activeElement).toBe(html.querySelector('a'));
    expect(isShown(field)).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(field.shadowRoot!.activeElement).toBe(tooltipOf(field));
  });

  it('takes an object, with an icon that classes of the page work in', async () => {
    const field = await mountTag(tag, content, 'label="Name"');
    field.tooltip = { content: 'Help', icon: '<i class="own">help</i>' };
    await settle();
    const icon = ownIconOf(field)!;
    expect(icon.querySelector('i.own')).not.toBeNull();
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(0);
    // The question mark is still there, but the icon is in its place.
    expect(iconOf(field).checkVisibility()).toBe(false);
    expect(iconOf(field).hasAttribute('tabindex')).toBe(false);

    // A new text keeps the icon, which can have the focus.
    icon.focus();
    field.tooltip = { content: '<b>More</b>', icon: '<i class="own">help</i>' };
    await settle();
    expect(document.activeElement).toBe(icon);
    expect(isShown(field)).toBe(true);
    expect((await readFocused()).name).toBe('More');

    field.tooltip = 'Help';
    await settle();
    expect(ownIconOf(field)).toBeNull();
    expect(iconOf(field).tabIndex).toBe(0);
    field.tooltip = undefined;
    await settle();
    expect(tooltipOf(field)).toBeNull();
  });

  it('does nothing but show the text with a click on an own icon', async () => {
    const field = await mountTag(tag, content, 'label="Name"');
    const log = vi.fn();
    field.addEventListener('zweChange', log);
    field.tooltip = { content: 'Help', icon: '<i>?</i>' };
    await settle();
    await userEvent.click(ownIconOf(field)!);
    await vi.waitFor(() => expect(isShown(field)).toBe(true));
    expect(document.activeElement).toBe(document.body);
    expect(log).not.toHaveBeenCalled();
    field.focus();
    await settle();
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).not.toBe(ownIconOf(field));
  });
});

describe('own icon', () => {
  const withIcon = async (icon: string, attributes = '') => {
    const field = await mountTag('zwe-input', '', attributes);
    field.tooltip = { content: 'Help', icon };
    await settle();

    return field;
  };

  it('can be a zwe-icon', async () => {
    const field = await withIcon('<zwe-icon name="info"></zwe-icon>');

    expect(
      ownIconOf(field)!.querySelector('zwe-icon')!.shadowRoot!.innerHTML,
    ).toContain('<path');
  });

  it('is cleaned, and becomes the question mark if nothing is left', async () => {
    const field = await withIcon(
      '<i onclick="x()" class="a">1</i><script></script>',
    );
    expect(ownIconOf(field)!.innerHTML).toBe('<i class="a">1</i>');
    field.tooltip = { content: 'Help', icon: '<script></script>' };
    await settle();
    expect(ownIconOf(field)).toBeNull();
    expect(iconOf(field)).not.toBeNull();
  });

  it('is not taken for a label', async () => {
    const field = await withIcon('<i>help</i>');
    expect(labelOf(field).matches('.--empty')).toBe(true);
    root.append(field.cloneNode(true));
    await settle();
    expect(labelOf(root.lastElementChild!).matches('.--empty')).toBe(true);
  });

  it('has the accent color', async () => {
    root.style.setProperty('--zwe-color-accent', 'rgb(1, 2, 3)');
    const field = await withIcon('<i>?</i>');
    expect(getComputedStyle(ownIconOf(field)!).color).toBe('rgb(1, 2, 3)');
  });
});

describe('name', () => {
  it.each(RICH_LABELS)(
    'stays the text of a rich label: %s',
    async (tag, slot) => {
      const field = await mountTag(
        tag,
        `<span ${slot}>Your <b>name</b></span>`,
        'tooltip="Help"',
      );

      field.focus();
      await settle();
      expect((await readFocused()).name).toBe('Your name');
    },
  );
});

describe('label', () => {
  it.each(TAGS)('is not needed for the icon: %s', async (tag, content) => {
    const field = await mountTag(tag, content, 'tooltip="Help"');
    expect(iconOf(field).getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it.each(TAGS)(
    'stays next to the icon when it is long: %s',
    async (tag, content) => {
      root.style.inlineSize = '200px';

      const field = await mountTag(
        tag,
        content,
        `label="${'A long label '.repeat(8)}" tooltip="Help"`,
      );

      const label = labelOf(field).getBoundingClientRect();
      const icon = iconOf(field).getBoundingClientRect();
      expect(icon.left).toBeGreaterThanOrEqual(label.right);
      expect(icon.right).toBeLessThanOrEqual(
        field.getBoundingClientRect().right + 1,
      );
      expect(icon.bottom).toBeLessThan(label.top + label.height / 2);
      root.style.inlineSize = '';
    },
  );
});

describe.each(['zwe-checkbox', 'zwe-toggle'])(
  '%s with its label first',
  tag => {
    it('has the icon between the label and the box', async () => {
      const field = await mountTag(
        tag,
        '',
        'label="Name" tooltip="Help" label-position="start" style="inline-size: 400px"',
      );
      const label = labelOf(field).getBoundingClientRect();
      const icon = iconOf(field).getBoundingClientRect();

      const box = field
        .shadowRoot!.querySelector('input')!
        .getBoundingClientRect();

      expect(icon.left - label.right).toBeLessThan(12);
      expect(icon.left).toBeGreaterThanOrEqual(label.right);
      expect(box.right).toBeCloseTo(field.getBoundingClientRect().right, 0);
    });

    it('still changes with a click on the label', async () => {
      const field = await mountTag(tag);
      await userEvent.click(labelOf(field));
      expect(field.isChecked).toBe(true);
    });
  },
);

describe('checkbox in a group', () => {
  const inGroup = (variant: string) =>
    mount(
      `<zwe-checkbox-group label="Group" variant="${variant}"><zwe-checkbox value="1" label="One" tooltip="Help"></zwe-checkbox></zwe-checkbox-group>`,
    );

  it('has its own icon', async () => {
    const group = await inGroup('default');
    expect(tooltipOf(group.firstElementChild!)).not.toBeNull();
    expect(tooltipOf(group)).toBeNull();
  });

  it('has none when it looks like a button', async () => {
    const group = await inGroup('merged-buttons');
    expect(tooltipOf(group.firstElementChild!)).toBeNull();
  });
});
