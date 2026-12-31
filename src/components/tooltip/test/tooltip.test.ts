import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/dialog/dialog';
import '@components/icon/icon';
import '@components/input/input';
import '@components/pill/pill';
import '@components/select/select';
import '@components/checkbox/checkbox';
import '@components/tooltip/tooltip';
import { readFocused } from '@utils/test/read-focused';

const root = document.createElement('main');
/** Something without a tooltip, to move the mouse to. */
const away = document.createElement('button');
const wait = (time = 50) => new Promise(resolve => setTimeout(resolve, time));
const BUTTON = '<button>Save</button>';
const ICON_BUTTON = '<button><zwe-icon name="trash"></zwe-icon></button>';

const ICON = '<zwe-icon name="circle-question-mark"></zwe-icon>';

const bubbleOf = (tooltip: Element) =>
  tooltip.shadowRoot!.querySelector<HTMLElement>('.tooltip')!;

const isShown = (tooltip: Element) =>
  bubbleOf(tooltip).matches(':popover-open');

async function mount(content = BUTTON, attributes = 'delay="0"') {
  root.innerHTML = `<zwe-tooltip content="Help" ${attributes}>${content}</zwe-tooltip>`;
  await wait();
  const tooltip = root.querySelector('zwe-tooltip')!;

  return {
    tooltip,
    trigger: tooltip.firstElementChild as HTMLElement,
    bubble: bubbleOf(tooltip),
  };
}

/** Moves the focus like the Tab key does. */
async function focus(element: HTMLElement) {
  await userEvent.keyboard('{Shift}');
  element.focus();
  await wait();
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await wait();
}

beforeEach(async () => {
  root.style.cssText = '--zwe-duration: 0s; padding: 150px';
  away.style.cssText = 'position: fixed; right: 0; bottom: 0';
  away.textContent = 'Away';
  document.body.append(root, away);
  await userEvent.hover(away);
});

afterEach(() => {
  root.replaceChildren();
  root.remove();
  away.remove();
});

describe('markup', () => {
  it.each([
    ['button', BUTTON],
    ['icon button', ICON_BUTTON],
    ['icon', ICON],
    ['text', '<span>Text</span>'],
    ['pill', '<zwe-pill>Text</zwe-pill>'],
  ])('matches the snapshot: %s', async (_name, content) => {
    const { tooltip } = await mount(content);
    expect(tooltip).toMatchSnapshot();
  });

  it('does not change the layout', async () => {
    const { trigger } = await mount('<div>Text</div>');
    expect(trigger.offsetWidth).toBe(root.clientWidth - 300);
  });
});

describe('mouse', () => {
  it('shows after the delay and hides again', async () => {
    const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');
    await userEvent.hover(trigger);
    expect(isShown(tooltip)).toBe(false);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await userEvent.hover(away);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });

  it('does not show when the pointer only passes by', async () => {
    const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');
    await userEvent.hover(trigger);
    await userEvent.hover(away);
    await wait(400);
    expect(isShown(tooltip)).toBe(false);
  });

  it('stays while the pointer is on the text', async () => {
    const { tooltip, trigger, bubble } = await mount();
    await userEvent.hover(trigger);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await userEvent.hover(bubble);
    await wait(300);
    expect(isShown(tooltip)).toBe(true);
  });

  it('stays after a click, until the pointer leaves', async () => {
    const { tooltip, trigger } = await mount();
    await userEvent.hover(trigger);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await userEvent.click(trigger);
    await wait(200);
    expect(isShown(tooltip)).toBe(true);
    expect(document.activeElement).toBe(trigger);
    await userEvent.hover(away);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });

  it('still shows after a click during the delay', async () => {
    // So long that a busy computer can't be slower with the click. The test doesn't wait for it.
    const { tooltip, trigger } = await mount(BUTTON, 'delay="60000"');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    try {
      await userEvent.hover(trigger);
      await userEvent.click(trigger);
      expect(isShown(tooltip)).toBe(false);
      vi.advanceTimersByTime(60000);
      expect(isShown(tooltip)).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides after a click on a button that already had the keyboard focus', async () => {
    const { tooltip, trigger } = await mount();
    await focus(trigger);
    await userEvent.click(trigger);
    expect(isShown(tooltip)).toBe(true);
    await userEvent.hover(away);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });

  it('stays in a field that people type in, also after another click', async () => {
    const { tooltip, trigger } = await mount('<input />');
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.hover(away);
    await wait(300);
    expect(isShown(tooltip)).toBe(true);
    (trigger as HTMLInputElement).blur();
    await wait();
    expect(isShown(tooltip)).toBe(false);
  });

  describe('when a click changes something', () => {
    /** Clicks at once or after the tooltip shows. */
    async function click(tooltip: Element, isEarly: boolean) {
      const trigger = tooltip.firstElementChild!;
      await userEvent.hover(trigger);

      if (!isEarly) {
        await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
      }

      await userEvent.click(trigger);
      // Longer than the delay.
      await wait(500);
    }

    it.each([true, false])('hides behind a dialog: %s', async isEarly => {
      const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');
      root.insertAdjacentHTML(
        'beforeend',
        '<zwe-dialog heading="A"></zwe-dialog>',
      );
      await wait();

      trigger.addEventListener('click', () => {
        root.querySelector('zwe-dialog')!.isOpen = true;
      });

      await click(tooltip, isEarly);
      expect(root.querySelector('zwe-dialog')!.isOpen).toBe(true);
      expect(isShown(tooltip)).toBe(false);
    });

    it.each([true, false])('hides at an open menu: %s', async isEarly => {
      const { tooltip, trigger } = await mount(
        '<zwe-select label="A"><option>B</option></zwe-select>',
        'delay="300"',
      );

      await click(tooltip, isEarly);
      const menu = trigger.shadowRoot!.querySelector('#menu')!;
      expect(menu.matches(':popover-open')).toBe(true);
      expect(isShown(tooltip)).toBe(false);
    });

    it.each([true, false])('goes with a removed button: %s', async isEarly => {
      const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');
      trigger.addEventListener('click', () => trigger.remove());
      await click(tooltip, isEarly);
      expect(isShown(tooltip)).toBe(false);
    });

    it.each([true, false])('goes with a hidden button: %s', async isEarly => {
      const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');
      trigger.addEventListener('click', () => (trigger.hidden = true));
      await click(tooltip, isEarly);
      expect(isShown(tooltip)).toBe(false);
    });

    it.each([true, false])('leaves a disabled button: %s', async isEarly => {
      const { tooltip, trigger } = await mount(BUTTON, 'delay="300"');

      trigger.addEventListener('click', () => {
        (trigger as HTMLButtonElement).disabled = true;
      });

      await click(tooltip, isEarly);
      expect(isShown(tooltip)).toBe(true);
      await userEvent.hover(away);
      await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
    });
  });

  it('shows on a disabled button', async () => {
    const { tooltip, trigger } = await mount('<button disabled>Save</button>');
    await userEvent.hover(trigger, { force: true });
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    await userEvent.hover(away);
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });

  it('does not react to a finger', async () => {
    const { tooltip } = await mount();
    tooltip.dispatchEvent(
      new PointerEvent('pointerenter', { pointerType: 'touch' }),
    );
    await wait();
    expect(isShown(tooltip)).toBe(false);
  });

  it('shows one at a time, and the next one without a delay', async () => {
    await mount();
    root.insertAdjacentHTML(
      'beforeend',
      '<zwe-tooltip content="Other" delay="5000"><button>Other</button></zwe-tooltip>',
    );
    await wait();
    const [first, second] = root.querySelectorAll('zwe-tooltip');
    await userEvent.hover(first.firstElementChild!);
    await vi.waitFor(() => expect(isShown(first)).toBe(true));
    // Keeps the first one open for as long as the mouse needs.
    (first.firstElementChild as HTMLElement).focus();
    await userEvent.hover(second.firstElementChild!);
    await vi.waitFor(() => expect(isShown(second)).toBe(true));
    expect(isShown(first)).toBe(false);
  });
});

describe('mouse on a tooltip that overlaps', () => {
  /** The text covers the lower half of the button, and goes on below it. */
  async function mountOverlapping() {
    const mounted = await mount(
      '<button style="width: 90px; height: 60px">Save</button>',
      'delay="0" placement="bottom" distance="-20"',
    );
    const { trigger, bubble, tooltip } = mounted;
    await userEvent.hover(trigger, { position: { x: 45, y: 5 } });
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
    const onClick = vi.fn();
    trigger.addEventListener('click', onClick);

    // To count how often it opens and closes.
    const onToggle = vi.fn();
    bubble.addEventListener('toggle', onToggle);
    await wait();
    onToggle.mockClear();

    return { ...mounted, onClick, onToggle };
  }

  it('lets clicks through to the button', async () => {
    const { trigger, onClick } = await mountOverlapping();
    await userEvent.click(trigger, { position: { x: 45, y: 50 } });
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('stays without flickering, also on the text next to the button', async () => {
    const { tooltip, trigger, bubble, onClick, onToggle } =
      await mountOverlapping();
    const { height, width } = bubble.getBoundingClientRect();
    const outside = { x: width / 2, y: height - 3 };

    await userEvent.hover(trigger, { position: { x: 45, y: 50 } });
    await userEvent.hover(bubble, { position: outside, force: true });
    await wait(300);
    expect(isShown(tooltip)).toBe(true);

    // The browser only notices that it is on the text when it moves again.
    await userEvent.hover(bubble, {
      position: { ...outside, x: outside.x + 1 },
      force: true,
    });
    await wait(300);
    expect(isShown(tooltip)).toBe(true);
    expect(bubble.matches(':hover')).toBe(true);

    // And back over the button.
    await userEvent.hover(trigger, {
      position: { x: 45, y: 50 },
      force: true,
    });
    await wait(300);
    expect(isShown(tooltip)).toBe(true);
    expect(onToggle).not.toHaveBeenCalled();
    await userEvent.click(trigger, { position: { x: 45, y: 50 } });
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('hides when the mouse goes from the text to somewhere else', async () => {
    const { tooltip, trigger, bubble } = await mountOverlapping();
    const { height, width } = bubble.getBoundingClientRect();
    const outside = { x: width / 2, y: height - 3 };

    await userEvent.hover(trigger, { position: { x: 45, y: 50 } });
    await userEvent.hover(bubble, { position: outside, force: true });
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    await wait(300);
    expect(isShown(tooltip)).toBe(false);
  });
});

describe('keyboard', () => {
  it('shows with the focus, without a delay', async () => {
    const { tooltip, trigger } = await mount(BUTTON, 'delay="5000"');
    await focus(trigger);
    expect(isShown(tooltip)).toBe(true);
    await focus(away);
    expect(isShown(tooltip)).toBe(false);
  });

  it('hides with Escape, and only then closes the dialog', async () => {
    root.innerHTML = `<zwe-dialog heading="Title" is-open><zwe-tooltip content="Help">${BUTTON}</zwe-tooltip></zwe-dialog>`;
    await wait();
    const dialog = root.querySelector('zwe-dialog')!;
    const tooltip = root.querySelector('zwe-tooltip')!;
    await focus(tooltip.querySelector('button')!);
    expect(isShown(tooltip)).toBe(true);

    // It is on top of the dialog.
    const { x, y, width, height } = bubbleOf(tooltip).getBoundingClientRect();
    const onTop = document.elementFromPoint(x + width / 2, y + height / 2)!;
    expect(onTop.closest('zwe-tooltip')).toBe(tooltip);

    await press('{Escape}');
    expect(isShown(tooltip)).toBe(false);
    expect(dialog.isOpen).toBe(true);
    await press('{Escape}');
    expect(dialog.isOpen).toBe(false);
  });
});

describe('keyboard on a button that changes', () => {
  it.each([
    ['disabled', (button: HTMLButtonElement) => (button.disabled = true)],
    ['removed', (button: HTMLButtonElement) => button.remove()],
  ])('hides when Enter makes it %s', async (_name, change) => {
    const { tooltip, trigger } = await mount();
    trigger.addEventListener('click', () =>
      change(trigger as HTMLButtonElement),
    );
    await focus(trigger);
    expect(isShown(tooltip)).toBe(true);
    await press('{Enter}');
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });
});

describe('on an icon or a text', () => {
  /** Touches the middle of an element like a finger. */
  async function tap(element: Element) {
    const { x, y, width, height } = element.getBoundingClientRect();
    const init = {
      bubbles: true,
      composed: true,
      cancelable: true,
      pointerType: 'touch',
      clientX: x + width / 2,
      clientY: y + height / 2,
    };

    for (const type of ['pointerenter', 'pointerdown', 'pointerup']) {
      element.dispatchEvent(
        new PointerEvent(type, { ...init, bubbles: type !== 'pointerenter' }),
      );
    }

    element.dispatchEvent(new PointerEvent('pointerleave', init));
    element.dispatchEvent(new PointerEvent('click', init));
    await wait(250);
  }

  it.each([
    ['icon', ICON, 'Help', undefined],
    [
      'icon with a label',
      '<zwe-icon name="info" label="Info"></zwe-icon>',
      'Info',
      'Help',
    ],
    ['icon of a font', '<i class="icon-help"></i>', 'Help', undefined],
    ['text', '<span>Total</span>', undefined, 'Help'],
  ])(
    'the keyboard and screen readers get to an %s',
    async (_name, content, name, description) => {
      const { tooltip, trigger } = await mount(content);
      await focus(trigger);
      expect(document.activeElement).toBe(trigger);
      expect(isShown(tooltip)).toBe(true);
      expect(getComputedStyle(trigger).outlineStyle).toBe('solid');

      const read = await readFocused();
      expect(read.description || undefined).toBe(description);

      if (name) {
        expect(read.name).toBe(name);
      }
    },
  );

  it('takes everything back', async () => {
    const { tooltip, trigger } = await mount(ICON);
    expect(trigger.getAttribute('tabindex')).toBe('0');
    tooltip.content = '';
    await wait();
    expect(trigger.getAttributeNames().sort()).toEqual(['class', 'name']);
    tooltip.content = 'Help';
    await wait();
    expect(trigger.getAttribute('tabindex')).toBe('0');
    tooltip.remove();
    expect(trigger.getAttributeNames().sort()).toEqual(['class', 'name']);
  });

  it.each([
    ['a button', BUTTON],
    ['a disabled button', '<button disabled>Save</button>'],
    ['a field', '<zwe-input label="A"></zwe-input>'],
    ['something with a field in it', '<div><input></div>'],
    ['something that the page skips', '<span tabindex="-1">Text</span>'],
  ])('gives no focus to %s', async (_name, content) => {
    const { trigger } = await mount(content);
    expect(trigger.getAttribute('tabindex')).not.toBe('0');
    expect(trigger.hasAttribute('role')).toBe(false);
  });

  it('gives no focus to an icon in a button', async () => {
    root.innerHTML = `<button><zwe-tooltip content="Help">${ICON}</zwe-tooltip></button>`;
    await wait();
    expect(root.querySelector('zwe-icon')!.hasAttribute('tabindex')).toBe(
      false,
    );
  });

  it('shows on a tap, until a tap somewhere else', async () => {
    const { tooltip, trigger } = await mount(ICON);
    await tap(trigger);
    expect(isShown(tooltip)).toBe(true);
    await tap(trigger);
    expect(isShown(tooltip)).toBe(true);
    await tap(away);
    expect(isShown(tooltip)).toBe(false);
  });

  it('does not show on a tap on a button', async () => {
    const { tooltip, trigger } = await mount();
    await tap(trigger);
    expect(isShown(tooltip)).toBe(false);
  });

  it('does not use the label around it', async () => {
    root.innerHTML = `
      <label>Name <input id="native"> <zwe-tooltip content="Help">${ICON}</zwe-tooltip></label>
      <zwe-input>Name <zwe-tooltip content="Help">${ICON}</zwe-tooltip></zwe-input>
      <zwe-checkbox>Name <zwe-tooltip content="Help">${ICON}</zwe-tooltip></zwe-checkbox>`;
    await wait();

    for (const icon of root.querySelectorAll('zwe-icon')) {
      await userEvent.click(icon);
      expect(document.activeElement).toBe(icon);
    }

    expect(root.querySelector('zwe-checkbox')!.isChecked).toBe(false);
  });
});

describe('touch and hold', () => {
  const touch = (element: Element, type: string, init: object = {}) =>
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: true,
        isPrimary: true,
        pointerType: 'touch',
        detail: type === 'click' ? 1 : 0,
        ...init,
      }),
    );

  async function mountClickable(content = BUTTON) {
    const mounted = await mount(content);
    const onClick = vi.fn((event: Event) => event.preventDefault());
    mounted.trigger.addEventListener('click', onClick);

    return { ...mounted, onClick };
  }

  it('shows on a button without running its action', async () => {
    const { tooltip, trigger, onClick } = await mountClickable();
    touch(trigger, 'pointerdown');
    await wait(300);
    expect(isShown(tooltip)).toBe(false);
    await wait(300);
    expect(isShown(tooltip)).toBe(true);
    expect(touch(trigger, 'contextmenu')).toBe(false);
    touch(trigger, 'pointerup');
    touch(trigger, 'click');
    expect(onClick).not.toHaveBeenCalled();
    expect(isShown(tooltip)).toBe(true);
    touch(away, 'pointerdown');
    expect(isShown(tooltip)).toBe(false);
  });

  it('lets the next tap, and a click from code, run the action', async () => {
    const { trigger, onClick } = await mountClickable();
    touch(trigger, 'pointerdown');
    await wait(600);
    touch(trigger, 'pointerup');
    trigger.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    touch(trigger, 'pointerdown');
    touch(trigger, 'pointerup');
    touch(trigger, 'click');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['a short tap', 'pointerup', {}],
    ['scrolling', 'pointercancel', {}],
    ['moving away', 'pointermove', { clientX: 30 }],
  ])('does not show after %s', async (_name, type, init) => {
    const { tooltip, trigger, onClick } = await mountClickable();
    touch(trigger, 'pointerdown');
    touch(trigger, type, init);
    await wait(600);
    expect(isShown(tooltip)).toBe(false);
    touch(trigger, 'click');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([
    ['a link', '<a href="#x">Link</a>'],
    ['a button without a text for it', BUTTON],
  ])('leaves %s alone', async (name, content) => {
    const { tooltip, trigger, onClick } = await mountClickable(content);

    if (name !== 'a link') {
      tooltip.content = '';
      await wait();
    }

    touch(trigger, 'pointerdown');
    await wait(600);
    expect(isShown(tooltip)).toBe(false);
    touch(trigger, 'pointerup');
    touch(trigger, 'click');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('leaves the buttons in a field alone', async () => {
    const { tooltip, trigger } = await mount(
      '<zwe-input type="number"></zwe-input>',
    );
    touch(trigger.shadowRoot!.querySelector('button')!, 'pointerdown');
    await wait(600);
    expect(isShown(tooltip)).toBe(false);
  });
});

describe('html', () => {
  const HTML =
    '<b class="mine">Strong</b><ul><li>One</li><li>Two <a href="/a">link</a></li></ul><script>1</script>';

  async function mountHtml(content = BUTTON) {
    const mounted = await mount(content);
    mounted.tooltip.content = HTML;
    await wait();

    return {
      ...mounted,
      html: mounted.tooltip.querySelector<HTMLElement>('.zwe-html')!,
    };
  }

  it('shows safe HTML, and keeps links', async () => {
    const { tooltip, trigger, html } = await mountHtml();
    expect(html.innerHTML).toBe(
      '<b class="mine">Strong</b><ul><li>One</li><li>Two <a href="/a">link</a></li></ul>',
    );
    await focus(trigger);
    expect(isShown(tooltip)).toBe(true);
    expect(html.offsetHeight).toBeGreaterThan(40);
    expect(bubbleOf(tooltip).textContent).toBe('');
  });

  it.each([
    ['description of a button', BUTTON, 'aria-description'],
    ['name of an icon button', ICON_BUTTON, 'aria-label'],
    ['name of an icon', ICON, 'aria-label'],
  ])('gives its text as the %s', async (_name, content, attribute) => {
    const { trigger } = await mountHtml(content);
    expect(trigger.getAttribute(attribute)).toBe('Strong One Two link');
  });

  describe('links', () => {
    const LINK = '<p>Some text</p><a href="#there">Read more</a>';

    async function mountLink(content = BUTTON, attributes = 'delay="0"') {
      const mounted = await mount(content, attributes);
      mounted.tooltip.content = LINK;
      await wait();
      const link = mounted.tooltip.querySelector<HTMLElement>('.zwe-html a')!;
      const onClick = vi.fn();
      link.addEventListener('click', onClick);

      return { ...mounted, link, onClick };
    }

    afterEach(() => history.replaceState(null, '', location.pathname));

    it.each([
      ['a button', BUTTON, 6],
      ['a link', '<a href="#other">Other</a>', 6],
      ['an icon', ICON, 6],
      ['something far away', BUTTON, 60],
      [
        'a button that it covers',
        '<button style="height: 90px">Save</button>',
        -60,
      ],
    ])('can be clicked at %s', async (_name, content, distance) => {
      const { tooltip, trigger, link, onClick } = await mountLink(content);
      tooltip.distance = distance;
      const onTriggerClick = vi.fn();
      trigger.addEventListener('click', onTriggerClick);
      await userEvent.hover(trigger, { position: { x: 3, y: 3 } });
      await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));

      if (distance > 6) {
        // Between the two, for as long as a slow hand needs.
        const { x, y } = trigger.getBoundingClientRect();
        await userEvent.hover(document.documentElement, {
          position: { x: x + 5 + scrollX, y: y - 30 + scrollY },
          force: true,
        });
        await wait(300);
        expect(isShown(tooltip)).toBe(true);
      }

      await userEvent.click(link);
      expect(onClick).toHaveBeenCalledOnce();
      expect(onTriggerClick).not.toHaveBeenCalled();
      expect(location.hash).toBe('#there');
    });

    it('does not use the label around it', async () => {
      root.innerHTML = `
        <label>Name <input type="checkbox"> <zwe-tooltip delay="0">${ICON}</zwe-tooltip></label>
        <zwe-checkbox>Name <zwe-tooltip delay="0">${ICON}</zwe-tooltip></zwe-checkbox>
        <zwe-input>Name <zwe-tooltip delay="0">${ICON}</zwe-tooltip></zwe-input>`;
      await wait();

      for (const tooltip of root.querySelectorAll('zwe-tooltip')) {
        tooltip.content = LINK;
        await wait();
        await userEvent.hover(tooltip.querySelector('zwe-icon')!);
        await vi.waitFor(() => expect(isShown(tooltip)).toBe(true));
        history.replaceState(null, '', location.pathname);
        await userEvent.click(tooltip.querySelector('a')!);
        expect(location.hash).toBe('#there');
        expect(document.activeElement).toBe(tooltip.querySelector('a'));
        await userEvent.click(tooltip.querySelector('p')!);
      }

      expect(root.querySelector('input')!.checked).toBe(false);
      expect(root.querySelector('zwe-checkbox')!.isChecked).toBe(false);
    });

    it('can be tapped', async () => {
      const { tooltip, trigger, link, onClick } = await mountLink(ICON);

      const touch = (element: Element, type: string) =>
        element.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            composed: true,
            cancelable: true,
            pointerType: 'touch',
          }),
        );

      touch(trigger, 'pointerdown');
      touch(trigger, 'click');
      await wait();
      expect(isShown(tooltip)).toBe(true);
      touch(link, 'pointerdown');
      trigger.blur();
      await wait(300);
      expect(isShown(tooltip)).toBe(true);
      link.click();
      expect(onClick).toHaveBeenCalledOnce();
      touch(away, 'pointerdown');
      expect(isShown(tooltip)).toBe(false);
    });

    it.each([
      ['a button', BUTTON],
      ['an icon', ICON],
      ['a field', '<zwe-input label="Name"></zwe-input>'],
    ])('can be reached with the keyboard from %s', async (_name, content) => {
      const { tooltip, trigger, link } = await mountLink(content);
      root.append(away);
      await focus(trigger);
      await press('{Tab}');
      expect(document.activeElement).toBe(link);
      expect(isShown(tooltip)).toBe(true);

      await press('{Shift>}{Tab}{/Shift}');
      expect(document.activeElement).toBe(trigger);
      expect(isShown(tooltip)).toBe(true);

      await press('{Tab}');
      await press('{Escape}');
      expect(document.activeElement).toBe(trigger);
      expect(isShown(tooltip)).toBe(false);
      await press('{Tab}');
      expect(document.activeElement).toBe(away);
    });

    it('hides when the focus goes on from the link', async () => {
      const { tooltip, trigger } = await mountLink();
      root.append(away);
      await focus(trigger);
      await press('{Tab}');
      await press('{Tab}');
      expect(document.activeElement).toBe(away);
      expect(isShown(tooltip)).toBe(false);
    });
  });

  it('works with classes of the page', async () => {
    const style = document.createElement('style');
    style.textContent = '.mine { color: rgb(1, 2, 3) }';
    root.before(style);
    const { html } = await mountHtml();
    expect(getComputedStyle(html.firstElementChild!).color).toBe(
      'rgb(1, 2, 3)',
    );
    style.remove();
  });

  it('changes to a plain text', async () => {
    const { tooltip, trigger } = await mountHtml();
    tooltip.content = 'Help';
    await wait();
    expect(tooltip.querySelector('.zwe-html')!.innerHTML).toBe('Help');
    expect(bubbleOf(tooltip).getAttribute('role')).toBe('tooltip');
    expect(trigger.getAttribute('aria-description')).toBe('Help');
  });

  it('shows nothing when nothing in it is safe', async () => {
    const { tooltip, trigger } = await mount();
    tooltip.content = '<script>1</script>';
    await wait();
    await focus(trigger);
    expect(isShown(tooltip)).toBe(false);
  });

  it('has one copy when the element is copied', async () => {
    const { tooltip } = await mountHtml();
    tooltip.setAttribute('content', HTML);
    await wait();
    const copy = tooltip.cloneNode(true) as Element;
    root.append(copy);
    await wait();
    expect(copy.querySelectorAll('.zwe-html')).toHaveLength(1);
  });
});

describe('screen readers', () => {
  it.each([
    ['a description', BUTTON, 'Save', 'Help'],
    ['the name of an icon button', ICON_BUTTON, 'Help', undefined],
    [
      'nothing twice',
      '<button aria-label="Help"><zwe-icon name="info"></zwe-icon></button>',
      'Help',
      undefined,
    ],
    [
      'a description of an icon with a label',
      '<button><zwe-icon name="trash" label="Delete"></zwe-icon></button>',
      'Delete',
      'Help',
    ],
    [
      'a description of a field',
      '<zwe-input label="Name"></zwe-input>',
      'Name',
      'Help',
    ],
  ])('get %s', async (_name, content, name, description) => {
    const { trigger } = await mount(content);
    await focus(trigger);
    const read = await readFocused();
    expect(read.name).toBe(name);
    expect(read.description || undefined).toBe(description);
  });

  it('get the errors of a field too', async () => {
    const { trigger } = await mount('<zwe-input label="Name"></zwe-input>');
    (trigger as HTMLZweInputElement).errors = 'Wrong';
    await wait();
    await focus(trigger);
    expect((await readFocused()).description).toBe('Wrong Help');
    const input = trigger.shadowRoot!.querySelector('input')!;
    await focus(away);
    expect(input.getAttribute('aria-describedby')).toBe('errors');
    expect(trigger.shadowRoot!.querySelector('#zwe-tooltip-text')).toBeNull();
  });

  it('get a changed text, and nothing after it is removed', async () => {
    const { tooltip, trigger } = await mount();
    expect(trigger.getAttribute('aria-description')).toBe('Help');
    tooltip.content = 'More help';
    await wait();
    expect(trigger.getAttribute('aria-description')).toBe('More help');
    root.append(trigger);
    await wait();
    expect(trigger.hasAttribute('aria-description')).toBe(false);
  });

  it('get what the page says itself', async () => {
    const { trigger, tooltip } = await mount(
      '<button aria-description="Mine">Save</button>',
    );
    tooltip.remove();
    expect(trigger.getAttribute('aria-description')).toBe('Mine');
  });
});

describe('text', () => {
  it('shows nothing without a text', async () => {
    const { tooltip, trigger } = await mount();
    await focus(trigger);
    expect(isShown(tooltip)).toBe(true);
    tooltip.content = '';
    await wait();
    expect(isShown(tooltip)).toBe(false);
    await focus(away);
    await focus(trigger);
    expect(isShown(tooltip)).toBe(false);
  });

  it('hides when it is taken off the page, and works after it comes back', async () => {
    const { tooltip, trigger } = await mount();
    await focus(trigger);
    tooltip.remove();
    expect(trigger.hasAttribute('aria-description')).toBe(false);
    root.append(tooltip);
    await wait();
    expect(isShown(tooltip)).toBe(false);
    expect(trigger.getAttribute('aria-description')).toBe('Help');
    await focus(trigger);
    expect(isShown(tooltip)).toBe(true);
  });
});

describe('position', () => {
  type Side = 'top' | 'bottom' | 'left' | 'right';

  /** On which side of the button the text is. */
  function sideOf(trigger: HTMLElement, bubble: HTMLElement): Side | undefined {
    const target = trigger.getBoundingClientRect();
    const box = bubble.getBoundingClientRect();

    const sides: Record<Side, boolean> = {
      top: box.bottom <= target.top,
      bottom: box.top >= target.bottom,
      left: box.right <= target.left,
      right: box.left >= target.right,
    };

    return (Object.keys(sides) as Side[]).find(side => sides[side]);
  }

  it.each([
    ['top', 'ltr', 'top'],
    ['bottom', 'ltr', 'bottom'],
    ['start', 'ltr', 'left'],
    ['end', 'ltr', 'right'],
    ['start', 'rtl', 'right'],
    ['end', 'rtl', 'left'],
  ])('shows at %s in %s text', async (placement, direction, side) => {
    const { trigger, bubble } = await mount(
      BUTTON,
      `placement="${placement}" dir="${direction}"`,
    );
    await focus(trigger);
    expect(sideOf(trigger, bubble)).toBe(side);
  });

  it.each([
    ['top', 'left: 100px; top: 0', 'bottom'],
    ['bottom', 'left: 100px; bottom: 0', 'top'],
    ['start', 'left: 0; top: 100px', 'right'],
    ['end', 'right: 0; top: 100px', 'left'],
    ['start', 'left: 0; right: 0; top: 100px', 'top'],
  ])(
    'moves from %s when there is no room: %s',
    async (placement, style, side) => {
      const { trigger, bubble } = await mount(
        `<button style="position: fixed; ${style}">Save</button>`,
        `placement="${placement}"`,
      );
      await focus(trigger);
      expect(sideOf(trigger, bubble)).toBe(side);
    },
  );

  it.each([
    ['top-start', 'ltr', 'top', 'left'],
    ['top-end', 'ltr', 'top', 'right'],
    ['bottom-start', 'ltr', 'bottom', 'left'],
    ['bottom-end', 'ltr', 'bottom', 'right'],
    ['start-top', 'ltr', 'left', 'top'],
    ['start-bottom', 'ltr', 'left', 'bottom'],
    ['end-top', 'ltr', 'right', 'top'],
    ['end-bottom', 'ltr', 'right', 'bottom'],
    ['top-start', 'rtl', 'top', 'right'],
    ['bottom-end', 'rtl', 'bottom', 'left'],
    ['start-top', 'rtl', 'right', 'top'],
  ] as const)(
    'lines up the edges at %s in %s text',
    async (placement, direction, side, edge) => {
      const { trigger, bubble } = await mount(
        '<button style="width: 90px; height: 70px">Save</button>',
        `placement="${placement}" dir="${direction}"`,
      );
      await focus(trigger);
      expect(sideOf(trigger, bubble)).toBe(side);
      expect(bubble.getBoundingClientRect()[edge]).toBeCloseTo(
        trigger.getBoundingClientRect()[edge],
        0,
      );
    },
  );

  it.each([
    ['top-start', 'left: 100px; top: 0', 'bottom', 'left'],
    ['bottom-end', 'left: 100px; bottom: 0', 'top', 'right'],
    ['start-bottom', 'left: 0; top: 100px', 'right', 'bottom'],
    ['end-top', 'right: 0; top: 100px', 'left', 'top'],
  ] as const)(
    'keeps the edges of %s when it moves: %s',
    async (placement, style, side, edge) => {
      const { trigger, bubble } = await mount(
        `<button style="position: fixed; width: 90px; height: 70px; ${style}">Save</button>`,
        `placement="${placement}"`,
      );
      await focus(trigger);
      expect(sideOf(trigger, bubble)).toBe(side);
      expect(bubble.getBoundingClientRect()[edge]).toBeCloseTo(
        trigger.getBoundingClientRect()[edge],
        0,
      );
    },
  );

  it('is in the middle when it moves to a side without those edges', async () => {
    const { trigger, bubble } = await mount(
      '<button style="position: fixed; left: 0; right: 0; top: 100px">Save</button>',
      'placement="start-top"',
    );
    await focus(trigger);
    const { left, width } = bubble.getBoundingClientRect();
    const target = trigger.getBoundingClientRect();
    expect(sideOf(trigger, bubble)).toBe('top');
    expect(left + width / 2).toBeCloseTo(target.left + target.width / 2, 0);
  });

  /** The space between the button and the text, on the side where the text is. */
  function distanceOf(trigger: HTMLElement, bubble: HTMLElement, side: Side) {
    const target = trigger.getBoundingClientRect();
    const box = bubble.getBoundingClientRect();

    return {
      top: target.top - box.bottom,
      bottom: box.top - target.bottom,
      left: target.left - box.right,
      right: box.left - target.right,
    }[side];
  }

  it.each([
    ['top', undefined, 'top', 6],
    ['top-start', 20, 'top', 20],
    ['bottom', 0, 'bottom', 0],
    ['bottom-end', -10, 'bottom', -10],
    ['start', -10, 'left', -10],
    ['end-top', 20, 'right', 20],
  ] as const)(
    'keeps the distance at %s: %s',
    async (placement, distance, side, expected) => {
      const { tooltip, trigger, bubble } = await mount(
        '<button style="width: 90px; height: 70px">Save</button>',
        `placement="${placement}"`,
      );
      await focus(trigger);

      if (distance !== undefined) {
        tooltip.distance = distance;
        await wait();
      }

      expect(distanceOf(trigger, bubble, side)).toBeCloseTo(expected, 0);
    },
  );

  it.each([
    ['20', 20],
    ['0', 0],
    ['-10', 6],
  ])(
    'only uses a distance on the other side that is not negative: %s',
    async (distance, expected) => {
      const { trigger, bubble } = await mount(
        '<button style="position: fixed; left: 100px; top: 0">Save</button>',
        `distance="${distance}"`,
      );
      await focus(trigger);
      expect(distanceOf(trigger, bubble, 'bottom')).toBeCloseTo(expected, 0);
    },
  );

  it('does not overlap above or below when there is no room at the sides', async () => {
    const { trigger, bubble } = await mount(
      '<button style="position: fixed; left: 0; right: 0; top: 100px">Save</button>',
      'placement="start" distance="-10"',
    );
    await focus(trigger);
    expect(distanceOf(trigger, bubble, 'top')).toBeCloseTo(6, 0);
  });

  it('stays in the window with a long text', async () => {
    const { tooltip, trigger, bubble } = await mount(
      '<button style="position: fixed; left: 0; top: 200px">Save</button>',
    );
    tooltip.content = 'A long text about this button. '.repeat(5);
    await wait();
    await focus(trigger);
    const { left, right, width } = bubble.getBoundingClientRect();
    expect(left).toBe(8);
    expect(right).toBeLessThanOrEqual(document.documentElement.clientWidth - 8);
    expect(width).toBeLessThanOrEqual(320);
  });

  it('is not cut off by a scrolling box, follows it, and hides with the button', async () => {
    root.innerHTML = `
      <div style="overflow: auto; height: 60px">
        <zwe-tooltip content="Help">${BUTTON}</zwe-tooltip>
        <div style="height: 500px"></div>
      </div>`;
    await wait();
    const box = root.querySelector('div')!;
    const tooltip = root.querySelector('zwe-tooltip')!;
    const bubble = bubbleOf(tooltip);
    await focus(tooltip.querySelector('button')!);
    const before = bubble.getBoundingClientRect();
    expect(before.bottom).toBeLessThanOrEqual(box.getBoundingClientRect().top);
    expect(document.elementFromPoint(before.x + 5, before.y + 5)).toBe(tooltip);

    box.scrollTop = 5;
    await wait();
    expect(bubble.getBoundingClientRect().top).toBeCloseTo(before.top - 5, 0);

    box.scrollTop = 300;
    await vi.waitFor(() => expect(isShown(tooltip)).toBe(false));
  });
});

describe('style', () => {
  it('uses the colors of the theme the other way around', async () => {
    root.style.setProperty('--zwe-color-text', 'rgb(1, 2, 3)');
    root.style.setProperty('--zwe-color-background', 'rgb(4, 5, 6)');
    const { bubble } = await mount();
    expect(getComputedStyle(bubble).backgroundColor).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(bubble).color).toBe('rgb(4, 5, 6)');
  });

  it('can be restyled', async () => {
    const { tooltip, trigger, bubble } = await mount(
      BUTTON,
      'style="--zwe-tooltip-color: rgb(1, 2, 3); --zwe-tooltip-background: rgb(4, 5, 6); --zwe-tooltip-width: 100px"',
    );
    tooltip.content = 'A text that needs a few lines';
    await wait();
    await focus(trigger);
    expect(getComputedStyle(bubble).color).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(bubble).backgroundColor).toBe('rgb(4, 5, 6)');
    expect(bubble.offsetWidth).toBeLessThanOrEqual(100);
  });
});
