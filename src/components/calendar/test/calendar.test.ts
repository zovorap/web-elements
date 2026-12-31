import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
// Prints elements in snapshots as HTML, with their shadow DOM.
import '@stencil/vitest';
import '@components/calendar/calendar';
import '@components/icon/icon';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

async function mount(attributes = '', set: object = {}) {
  root.innerHTML = `<button>Before</button><zwe-calendar ${attributes} locale="en-US"></zwe-calendar>`;
  const calendar = root.querySelector('zwe-calendar')!;
  Object.assign(calendar, set);
  await settle();
  const log: string[] = [];
  calendar.addEventListener('zweChange', event => log.push(event.detail.value));

  const find = (selector: string) =>
    calendar.shadowRoot!.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [
    ...calendar.shadowRoot!.querySelectorAll<HTMLElement>(selector),
  ];

  return {
    calendar,
    log,
    find,
    all,
    title: () => find('.status').textContent,
    focused: () =>
      calendar.shadowRoot!.activeElement?.getAttribute('aria-label'),
    /** A day, month or year by what screen readers announce. */
    cell: (label: string) => find(`.cell[aria-label*="${label}"]`),
    async click(target: HTMLElement) {
      target.click();
      await settle();
    },
    async focusGrid() {
      find('.cell[tabindex="0"]').focus();
      await settle();
    },
  };
}

async function press(keys: string) {
  await userEvent.keyboard(keys);
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 12), toFake: ['Date'] });
  document.body.append(root);
});

afterEach(() => {
  root.remove();
  vi.useRealTimers();
});

describe('markup', () => {
  it.each([
    ['a day', 'value="2026-12-31"'],
    [
      'a range, limits and a button',
      'value="2026-12-08/2026-12-10" is-range min="2026-12-03" max="2026-12-30" disabled-dates="2026-12-15" has-today-button',
    ],
    ['small', 'variant="small" value="2026-12-31"'],
    ['another language', 'locale="nl" value="2024-02-29"'],
  ])('matches the snapshot: %s', async (_name, attributes) => {
    const { calendar } = await mount(attributes);
    expect(calendar).toMatchSnapshot();
  });

  it.each(['month', 'year'])('matches the snapshot: every %s', async part => {
    const { calendar, find, click } = await mount('value="2026-12-31"');
    await click(find(`[part="${part}"]`));
    expect(calendar).toMatchSnapshot();
  });
});

describe('days', () => {
  it('starts at the value, or else today', async () => {
    const { calendar, title, find } = await mount();
    expect(title()).toBe('December 2026');
    expect(find('.--today').getAttribute('aria-current')).toBe('date');
    calendar.value = '2024-02-29';
    await settle();
    expect(title()).toBe('February 2024');
    expect(find('.--selected').textContent).toBe('29');
  });

  it('starts within the limits', async () => {
    const { calendar, title } = await mount('min="2027-03-10"');
    expect(title()).toBe('March 2027');
    calendar.min = undefined;
    calendar.max = '2025-01-05';
    await settle();
    expect(title()).toBe('January 2025');
  });

  it('ignores values that are not a date', async () => {
    const { all, title } = await mount('value="2026-02-30"');
    expect(all('.--selected')).toEqual([]);
    expect(title()).toBe('December 2026');
  });

  it.each([
    ['en-US', undefined, 'Sunday'],
    ['en-GB', undefined, 'Monday'],
    ['en-US', 6, 'Saturday'],
  ])('starts the week in %s with %s', async (locale, day, name) => {
    const { find, all } = await mount('value="2026-12-31"', {
      locale,
      firstDayOfWeek: day,
    });
    expect(find('th').getAttribute('aria-label')).toBe(name);
    // The days are in the right column.
    expect(all('.cell')[0].getAttribute('aria-label')).toContain(name);
    expect(all('.cell')).toHaveLength(42);
  });

  it('is smaller with the small variant, in every view', async () => {
    const { calendar, find, click } = await mount('value="2026-12-31"');
    const size = () => {
      const { width, height } = calendar.getBoundingClientRect();

      return [Math.round(width), Math.round(height)];
    };
    const normal = size();
    calendar.variant = 'small';
    await settle();
    const small = size();
    expect(normal[0]).toBe(280);
    expect(small[0]).toBe(224);
    expect(small[1]).toBeLessThan(normal[1]);

    for (const part of ['month', 'year']) {
      await click(find(`[part="${part}"]`));
      expect(size()).toEqual(small);
    }

    calendar.style.setProperty('--zwe-calendar-day-size', '3rem');
    expect(size()[0]).toBe(336);
  });

  it.each(['default', 'small'])(
    'has a heading and weekdays that fit in every language: %s',
    async variant => {
      const { calendar, find, all } = await mount(`variant="${variant}"`);

      for (const locale of [
        'en',
        'nl',
        'fr',
        'ru',
        'ar',
        'fa',
        'ja',
        'vi',
        'hu',
      ]) {
        calendar.locale = locale;
        // The longest name in many of them.
        calendar.value = '2026-09-15';
        await settle();

        const [month, year] = all('.name');
        expect(year.offsetTop).toBe(month.offsetTop);
        expect(find('.names').scrollWidth).toBeLessThanOrEqual(
          find('.names').clientWidth,
        );

        for (const day of all('th')) {
          expect(day.scrollWidth).toBeLessThanOrEqual(day.clientWidth);
        }
      }
    },
  );

  it('writes Russian names in the right form', async () => {
    const { calendar, find, all } = await mount('value="2026-12-31"');
    calendar.locale = 'ru';
    await settle();
    expect(find('[part="month"]').textContent).toBe('декабрь');
    expect(all('th').map(day => day.textContent)).toEqual([
      ...['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'],
    ]);
    expect(find('.--selected').getAttribute('aria-label')).toContain(
      'четверг, 31 декабря 2026',
    );
  });

  it.each([
    ['zh-CN', ['2026年', '12月']],
    ['ja', ['2026年', '12月']],
    ['ko', ['2026년', '12월']],
    ['es', ['diciembre', '2026']],
    // These have another calendar by default, where it is the year 1405 or 2569.
    ['fa', ['دسامبر', '2026']],
    ['th', ['ธันวาคม', '2026']],
  ])('names the Gregorian month and year in %s', async (locale, names) => {
    const { calendar, all, find, click } = await mount('value="2026-12-31"');
    calendar.locale = locale;
    await settle();
    const shown = all('.name').map(name => name.textContent);
    expect(shown.toSorted()).toEqual(names.toSorted());
    expect(find('.--selected').textContent).toBe('31');
    expect(find('.--selected').getAttribute('aria-label')).toContain('2026');
    await click(find('[part="year"]'));
    expect(find('.--selected').textContent).toBe('2026');
  });

  it('chooses a day once, and tells the full date', async () => {
    const { calendar, log, cell, click } = await mount();
    const day = cell('Thursday, December 24, 2026');
    await click(day);
    await click(day);
    expect(calendar.value).toBe('2026-12-24');
    expect(log).toEqual(['2026-12-24']);
    expect(day.getAttribute('aria-selected')).toBe('true');
  });

  it('goes to the next month with one of its days', async () => {
    const { log, cell, click, title } = await mount();
    await click(cell('January 2, 2027'));
    expect(log).toEqual(['2027-01-02']);
    expect(title()).toBe('January 2027');
  });

  it('does not choose disabled days', async () => {
    const { log, cell, click, focusGrid } = await mount(
      'value="2026-12-15" min="2026-12-10" max="2026-12-20"',
      { disabledDates: (date: string) => date.endsWith('16') },
    );
    await click(cell('December 9,'));
    await click(cell('December 21,'));
    await click(cell('December 16,'));
    await focusGrid();
    await press('{ArrowRight}{Enter}');
    expect(log).toEqual([]);
    expect(cell('December 16,').getAttribute('aria-disabled')).toBe('true');
  });

  it('chooses today with the button', async () => {
    const { calendar, log, find, click, title } = await mount(
      'value="2020-01-01" has-today-button',
    );
    await click(find('.today'));
    expect(log).toEqual(['2026-12-30']);
    expect(title()).toBe('December 2026');
    calendar.max = '2026-12-01';
    await settle();
    expect(find('.today').matches(':disabled')).toBe(true);
  });
});

describe('keyboard', () => {
  it.each([
    ['{ArrowRight}', 'January 1, 2027'],
    ['{ArrowLeft}', 'December 30, 2026'],
    ['{ArrowDown}', 'January 7, 2027'],
    ['{ArrowUp}', 'December 24, 2026'],
    ['{Home}', 'December 27, 2026'],
    ['{End}', 'January 2, 2027'],
    ['{PageUp}', 'November 30, 2026'],
    ['{PageDown}{PageDown}', 'February 28, 2027'],
    ['{Shift>}{PageUp}{/Shift}', 'December 31, 2025'],
  ])('moves with %s', async (keys, date) => {
    const { log, focused, focusGrid, all } = await mount('value="2026-12-31"');
    await focusGrid();

    for (const key of keys.match(/\{Shift.*|\{\w+\}/g) ?? []) {
      await press(key);
    }

    expect(focused()).toContain(date);
    expect(all('.cell[tabindex="0"]')).toHaveLength(1);
    expect(log).toEqual([]);
  });

  it('goes the other way in right-to-left text', async () => {
    const { calendar, focused, focusGrid } = await mount('value="2026-12-15"');
    calendar.dir = 'rtl';
    await focusGrid();
    await press('{ArrowLeft}');
    expect(focused()).toContain('December 16');
  });

  it('stops at the limits', async () => {
    const { focused, focusGrid } = await mount(
      'value="2026-12-15" max="2026-12-20"',
    );
    await focusGrid();
    await press('{PageDown}');
    expect(focused()).toContain('December 20');
  });

  it.each(['{Enter}', ' '])('chooses with "%s"', async key => {
    const { log, focusGrid, focused } = await mount('value="2026-12-15"');
    await focusGrid();
    await press('{ArrowRight}');
    await press(key);
    expect(log).toEqual(['2026-12-16']);
    expect(focused()).toContain('December 16');
  });

  it('has one stop in the grid', async () => {
    const { calendar, focused } = await mount('value="2026-12-15"');
    root.querySelector('button')!.focus();
    await press('{Tab}');
    expect(calendar.shadowRoot!.activeElement!.getAttribute('part')).toBe(
      'previous',
    );
    await press('{Tab}{Tab}{Tab}{Tab}');
    expect(focused()).toContain('December 15');
    await press('{Tab}');
    expect(document.activeElement).not.toBe(calendar);
  });

  it('can be left out of the tab order', async () => {
    const { calendar } = await mount('tabindex="-1"');
    root.querySelector('button')!.focus();
    await press('{Tab}');
    expect(document.activeElement).not.toBe(calendar);
  });
});

describe('months and years', () => {
  it('turns pages, and stops at the limits', async () => {
    const { find, click, title } = await mount(
      'value="2026-12-15" max="2027-01-05"',
    );
    await click(find('[part="next"]'));
    expect(title()).toBe('January 2027');
    expect(find('[part="next"]').getAttribute('aria-disabled')).toBe('true');
    await click(find('[part="next"]'));
    expect(title()).toBe('January 2027');
    await click(find('[part="previous"]'));
    expect(title()).toBe('December 2026');
  });

  it('chooses a month and a year without changing the value', async () => {
    const { log, find, click, cell, title, focused } =
      await mount('value="2026-12-31"');
    await click(find('[part="month"]'));
    expect(focused()).toBe('December 2026');
    await click(cell('February 2026'));
    expect(title()).toBe('February 2026');
    expect(focused()).toContain('February 28');
    await click(find('[part="year"]'));
    expect(title()).toBe('2016 – 2039');
    await click(cell('2024'));
    expect(title()).toBe('February 2024');
    expect(log).toEqual([]);
  });

  it('works with the keyboard', async () => {
    const { find, click, title, focused } = await mount('value="2026-12-31"');
    await click(find('[part="month"]'));
    await press('{ArrowUp}');
    await press('{Home}');
    expect(focused()).toBe('July 2026');
    await press('{PageUp}');
    expect(focused()).toBe('July 2025');
    await press('{Enter}');
    expect(title()).toBe('July 2025');
    await click(find('[part="year"]'));
    await press('{ArrowDown}');
    expect(focused()).toBe('2029');
    await press('{PageDown}');
    expect(focused()).toBe('2053');
    await press('{Escape}');
    expect(title()).toBe('July 2053');
  });

  it('turns off what is outside the limits', async () => {
    const { find, all, click, cell, title } = await mount(
      'value="2026-06-15" min="2026-03-20" max="2027-02-01"',
    );
    await click(find('[part="month"]'));
    expect(all('.--disabled').map(each => each.textContent)).toEqual([
      'Jan',
      'Feb',
    ]);
    await click(cell('March 2026'));
    expect(title()).toBe('March 2026');
    await click(find('[part="year"]'));
    expect(all('.cell:not(.--disabled)')).toHaveLength(2);
    expect(all('.cell[tabindex="0"]')).toHaveLength(1);
  });

  it('survives the first and the last years', async () => {
    const { calendar, find, all, click, title } =
      await mount('value="0001-01-01"');
    expect(title()).toMatch(/January 1/);
    await click(find('[part="year"]'));
    expect(all('.cell[tabindex="0"]')).toHaveLength(1);
    calendar.value = '9999-12-31';
    await settle();
    expect(title()).toBe('December 9999');
    expect(find('[part="next"]').getAttribute('aria-disabled')).toBe('true');
  });
});

describe('range', () => {
  it('chooses two days, in any order', async () => {
    const { calendar, log, cell, click, all } = await mount('is-range');
    await click(cell('December 20'));
    expect(log).toEqual([]);
    expect(calendar.value).toBe('');
    await click(cell('December 17'));
    expect(log).toEqual(['2026-12-17/2026-12-20']);
    expect(all('[aria-selected="true"]')).toHaveLength(4);
    // The next click starts again.
    await click(cell('December 22'));
    expect(all('[aria-selected="true"]')).toHaveLength(1);
    expect(log).toHaveLength(1);
  });

  it('can be a single day', async () => {
    const { log, cell, click } = await mount('is-range');
    await click(cell('December 20'));
    await click(cell('December 20'));
    expect(log).toEqual(['2026-12-20/2026-12-20']);
  });

  it('works with the keyboard, and Escape takes back the first day', async () => {
    const { log, focusGrid, all } = await mount(
      'is-range value="2026-12-02/2026-12-03"',
    );
    const onEscape = vi.fn();
    const listener = (event: KeyboardEvent) =>
      event.key === 'Escape' && onEscape(event.defaultPrevented);
    document.addEventListener('keydown', listener);
    await focusGrid();
    await press('{ArrowDown}');
    await press('{Enter}');
    await press('{ArrowRight}');
    await press('{ArrowRight}');
    expect(all('[aria-selected="true"]')).toHaveLength(3);
    await press('{Escape}');
    expect(all('[aria-selected="true"]')).toHaveLength(2);
    await press('{Escape}');
    expect(onEscape.mock.calls).toEqual([[true], [false]]);
    await press('{Enter}');
    await press('{ArrowDown}');
    await press('{Enter}');
    expect(log).toEqual(['2026-12-11/2026-12-18']);
    document.removeEventListener('keydown', listener);
  });

  it('goes over disabled days, but does not end there', async () => {
    const { log, cell, click } = await mount(
      'is-range disabled-dates="2026-12-15"',
    );
    await click(cell('December 14'));
    await click(cell('December 15'));
    expect(log).toEqual([]);
    await click(cell('December 16'));
    expect(log).toEqual(['2026-12-14/2026-12-16']);
  });
});

it('fits on a narrow screen', async () => {
  root.style.width = '280px';
  const { calendar } = await mount('value="2026-12-15"');
  expect(calendar.getBoundingClientRect().width).toBeLessThanOrEqual(280);
  expect(root.scrollWidth).toBeLessThanOrEqual(280);
  root.style.width = '';
});
