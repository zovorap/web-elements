import {
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type {
  CalendarChangeDetail,
  CalendarVariant,
  DateLimits,
  DateRange,
  DisabledDates,
} from '@models/calendar.model';
import {
  DAYS_IN_WEEK,
  addDays,
  dateFormatter,
  findDateProblem,
  findFirstDayOfWeek,
  findLocale,
  readRange,
  toRange,
  toUtc,
  today,
  writeRange,
} from '@utils/date';
import type { CalendarCell, CalendarView } from './calendar-view.model';
import { calendarViewService } from './calendar-view.service';

/** Any Monday. */
const MONDAY = '2024-01-01';

/** How many characters of the name of a weekday fit above the days. */
const LONGEST_WEEKDAY = 5;

/**
 * A month where people choose a day, or a first and a last day. For a field in a form, use `zwe-datepicker`, which
 * opens this calendar.
 *
 * A click on the month or the year shows all months or years to choose from.
 *
 * @part header - The line with the month, the year and the arrows.
 * @part previous - The button with the arrow back.
 * @part next - The button with the arrow forward.
 * @part month - The button with the month.
 * @part year - The button with the year.
 * @part grid - The days, months or years.
 * @part day - A day, a month or a year in the grid.
 * @part today - The button that chooses today.
 */
@Component({
  tag: 'zwe-calendar',
  styleUrl: 'calendar.scss',
  shadow: { delegatesFocus: true },
})
export class ZweCalendar {
  @Element() el!: HTMLElement;

  /**
   * The chosen day as `yyyy-mm-dd`, such as `2026-12-31`, in every language. With `is-range`, two days with a slash in
   * between: `2026-12-24/2026-12-31`. Empty if nothing is chosen.
   */
  @Prop({ mutable: true }) value = '';

  /** Lets people choose a first and a last day instead of a single one. */
  @Prop({ reflect: true }) isRange = false;

  /** The first day that people can choose, as `yyyy-mm-dd`. */
  @Prop() min?: string;

  /** The last day that people can choose, as `yyyy-mm-dd`. */
  @Prop() max?: string;

  /**
   * Days that people can't choose, as `yyyy-mm-dd` with spaces in between. From code, it can also be a list, or a
   * function that gets a day and returns whether it is disabled. A range can go over them, but not start or end there.
   */
  @Prop() disabledDates?: DisabledDates;

  /**
   * The language of the names, such as `nl` or `en-CA`. By default the `lang` of the page. If that has no region, the
   * region comes from the browser.
   */
  @Prop() locale?: string;

  /** The day that weeks start with, from 1 for Monday to 7 for Sunday. By default what is usual in the region. */
  @Prop() firstDayOfWeek?: number;

  /** With `small`, the text and the days are smaller. On touch screens, the days keep their size, to tap them easily. */
  @Prop() variant: CalendarVariant = 'default';

  /** What screen readers call the calendar. */
  @Prop() label = 'Calendar';

  /** Shows a button that chooses today. */
  @Prop() hasTodayButton = false;

  /** The text of the button that chooses today. */
  @Prop() todayLabel = 'Today';

  /** What screen readers announce for the arrow back. */
  @Prop() previousLabel = 'Previous';

  /** What screen readers announce for the arrow forward. */
  @Prop() nextLabel = 'Next';

  /** What screen readers announce after the month, which is a button. */
  @Prop() monthLabel = 'choose a month';

  /** What screen readers announce after the year, which is a button. */
  @Prop() yearLabel = 'choose a year';

  @State() view: CalendarView = 'days';

  /** The day that the keyboard is at. The calendar shows its month. */
  @State() active = today();

  /** The first day that people chose, while they still have to choose the other one. */
  @State() pending?: string;

  /** The day under the mouse, to show the range that a click would choose. */
  @State() hovered?: string;

  /** Fires after a person chooses another day, or both days of a range. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<CalendarChangeDetail>;

  /** @internal Fires each time that a person is done, also with the same day as before, so that a popup can close. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChoose!: EventEmitter<CalendarChangeDetail>;

  private box?: HTMLElement;
  private grid?: HTMLElement;
  /** The value that a person chose here. Another one comes from code. */
  private chosenValue?: string;
  /** Whether the active cell gets the focus after the next render. */
  private shouldFocus = false;

  componentWillLoad() {
    this.showValue();
  }

  componentDidRender() {
    if (this.shouldFocus) {
      this.shouldFocus = false;
      this.grid?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      this.box?.removeAttribute('tabindex');
    }
  }

  @Watch('value')
  onValueChange() {
    if (this.value !== this.chosenValue) {
      this.showValue();
    }
  }

  @Watch('isRange')
  showValue() {
    this.chosenValue = undefined;
    this.pending = undefined;
    this.view = 'days';
    // Without a value, it stays where it is, because people can be in the middle of typing one.
    this.active = this.limit(this.range()?.start ?? this.active);
  }

  @Watch('min')
  @Watch('max')
  onLimitChange() {
    this.active = this.limit(this.active);
  }

  render() {
    const locale = findLocale(this.el, this.locale);
    const todayDate = today();

    return (
      <Host>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields */}
        <div
          ref={box => (this.box = box)}
          class={{ calendar: true, '--small': this.variant === 'small' }}
          role="group"
          aria-label={this.label}
          onKeyDown={event => this.onEscape(event)}
        >
          {this.renderHeader(locale)}

          {this.renderGrid(locale, todayDate)}

          {this.hasTodayButton && (
            <button
              part="today"
              class="zwe-button --text --small today"
              type="button"
              disabled={!!findDateProblem(todayDate, this.limits())}
              onClick={() => this.chooseDay(todayDate)}
            >
              {this.todayLabel}
            </button>
          )}
        </div>
      </Host>
    );
  }

  private renderHeader(locale: string) {
    const names = dateFormatter(locale, { month: 'long', year: 'numeric' })
      .formatToParts(toUtc(this.active))
      .map(({ type, value }, index, parts) => ({
        type,
        // In Chinese, for example, the words for the year and the month come right after the numbers.
        value: value + (/^\p{L}+/u.exec(parts[index + 1]?.value ?? '') ?? ''),
      }))
      .filter(({ type }) => type === 'month' || type === 'year');

    const title =
      this.view === 'years'
        ? calendarViewService.yearsAround(this.active).join(' – ')
        : names
            .filter(({ type }) => type === 'year' || this.view === 'days')
            .map(({ value }) => value)
            .join(' ');

    return (
      <div part="header" class="header">
        {this.renderArrow(-1)}

        <div class="names">
          {/* Some languages start with the year. */}
          {names.map(({ type, value }) =>
            this.renderName(type === 'month' ? 'months' : 'years', value),
          )}
        </div>

        {this.renderArrow(1)}

        <div class="status" role="status">
          {title}
        </div>
      </div>
    );
  }

  private renderName(view: CalendarView, name: string) {
    const isMonth = view === 'months';
    const isOpen = this.view === view;

    return (
      <button
        key={view}
        part={isMonth ? 'month' : 'year'}
        class={{
          'zwe-button --text --small name': true,
          '--open': isOpen,
        }}
        type="button"
        aria-label={`${name}, ${isMonth ? this.monthLabel : this.yearLabel}`}
        aria-expanded={isOpen ? 'true' : 'false'}
        onClick={() => this.show(isOpen ? 'days' : view)}
      >
        {name}

        <zwe-icon name="chevron-down"></zwe-icon>
      </button>
    );
  }

  private renderArrow(direction: 1 | -1) {
    const isNext = direction > 0;

    const target = calendarViewService.turnPage(
      this.view,
      this.active,
      direction,
      this.limits(),
    );

    return (
      <button
        part={isNext ? 'next' : 'previous'}
        class={{
          'zwe-button --text --small arrow': true,
          '--off': !target,
        }}
        type="button"
        // Not `disabled`, because the button would lose the focus at the last page.
        aria-disabled={target ? undefined : 'true'}
        onClick={() => (this.active = target ?? this.active)}
      >
        <zwe-icon
          name={isNext ? 'chevron-right' : 'chevron-left'}
          label={isNext ? this.nextLabel : this.previousLabel}
        ></zwe-icon>
      </button>
    );
  }

  private renderGrid(locale: string, todayDate: string) {
    const { view, active } = this;
    const firstDayOfWeek = findFirstDayOfWeek(locale, this.firstDayOfWeek);
    const shown = this.shownRange();

    const rows = calendarViewService.rows(view, active, this.limits(), {
      locale,
      firstDayOfWeek,
    });

    return (
      <table
        // A new one for each view, because their cells have nothing in common.
        key={view}
        ref={grid => (this.grid = grid)}
        part="grid"
        class={{ grid: true, [`--${view}`]: true }}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: people move through it with the arrow keys
        role="grid"
        aria-label={this.label}
        aria-multiselectable={this.isRange ? 'true' : undefined}
        onKeyDown={event => this.onKeyDown(event, firstDayOfWeek)}
        onMouseLeave={() => (this.hovered = undefined)}
      >
        {view === 'days' && this.renderWeekdays(locale, firstDayOfWeek)}

        <tbody>
          {rows.map(cells => (
            <tr>
              {cells.map(cell => this.renderCell(cell, shown, todayDate))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  private renderWeekdays(locale: string, firstDayOfWeek: number) {
    const long = dateFormatter(locale, { weekday: 'long' });
    const short = dateFormatter(locale, { weekday: 'short' });
    const narrow = dateFormatter(locale, { weekday: 'narrow' });

    const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
      toUtc(addDays(MONDAY, firstDayOfWeek - 1 + index)),
    );

    // In some languages, such as Arabic, the short names are as long as the full ones.
    const isShort = days.every(
      day => short.format(day).length <= LONGEST_WEEKDAY,
    );

    return (
      <thead>
        <tr>
          {days.map(day => (
            <th scope="col" aria-label={long.format(day)}>
              {(isShort ? short : narrow).format(day)}
            </th>
          ))}
        </tr>
      </thead>
    );
  }

  private renderCell(
    { date, text, label, isOutside, isDisabled }: CalendarCell,
    shown: DateRange | undefined,
    todayDate: string,
  ) {
    const { view } = this;

    const period = (each: string) => calendarViewService.cellPeriod(view, each);

    const own = period(date);
    // Outside the limits, several months or years can go to the same day.
    const isActive =
      (view === 'days' || !isDisabled) && own === period(this.active);
    const isStart = !!shown && own === period(shown.start);
    const isEnd = !!shown && own === period(shown.end);
    const isBetween =
      view === 'days' && !!shown && date > shown.start && date < shown.end;
    const isToday = own === period(todayDate);

    return (
      // biome-ignore lint/a11y/useFocusableInteractive: it is focusable
      <td
        part="day"
        class={{
          cell: true,
          '--outside': isOutside,
          '--disabled': isDisabled,
          '--today': isToday,
          '--selected': isStart || isEnd,
          '--between': isBetween,
          '--start': view === 'days' && isStart && !isEnd,
          '--end': view === 'days' && isEnd && !isStart,
        }}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: people choose it
        role="gridcell"
        tabindex={isActive ? 0 : -1}
        aria-label={label}
        aria-selected={isStart || isEnd || isBetween ? 'true' : 'false'}
        aria-disabled={isDisabled ? 'true' : undefined}
        aria-current={isToday ? 'date' : undefined}
        onClick={() => !isDisabled && this.choose(date)}
        onMouseMove={() => (this.hovered = date)}
      >
        <span class="text">{text}</span>
      </td>
    );
  }

  private limits(): DateLimits {
    const { min, max, disabledDates } = this;

    return { min, max, disabledDates };
  }

  private limit(date: string) {
    return calendarViewService.limit(date, this.limits());
  }

  private range() {
    return readRange(this.value, this.isRange);
  }

  /** The chosen days, or the ones that the next click would choose. */
  private shownRange() {
    return this.pending
      ? toRange(this.pending, this.hovered ?? this.active)
      : this.range();
  }

  private show(view: CalendarView) {
    if (view !== this.view) {
      // The cell with the focus goes away. Without this, the focus would leave the calendar, which closes a popup.
      this.box?.setAttribute('tabindex', '-1');
      this.box?.focus({ preventScroll: true });
    }

    this.view = view;
    this.shouldFocus = true;
  }

  private onEscape(event: KeyboardEvent) {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      (this.view === 'days' && !this.pending)
    ) {
      return;
    }

    // Goes one step back first. Then the key can close a popup or a dialog around it.
    event.preventDefault();

    if (this.view === 'days') {
      this.pending = undefined;
    } else {
      this.show('days');
    }
  }

  private onKeyDown(event: KeyboardEvent, firstDayOfWeek: number) {
    const { key } = event;

    if (event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }

    if (key === 'Enter' || key === ' ') {
      event.preventDefault();

      if (!event.repeat) {
        this.choose(this.active);
      }

      return;
    }

    const date = calendarViewService.dateAfterKey(key, this.active, {
      view: this.view,
      firstDayOfWeek,
      isRightToLeft: getComputedStyle(this.el).direction === 'rtl',
      isShift: event.shiftKey,
    });

    if (!date) {
      return;
    }

    // Otherwise the page scrolls.
    event.preventDefault();
    this.hovered = undefined;
    this.active = this.limit(date);
    this.shouldFocus = true;
  }

  /** Takes a day, or goes to a month or a year. */
  private choose(date: string) {
    if (this.view === 'days') {
      this.chooseDay(date);
    } else {
      this.active = date;
      this.show('days');
    }
  }

  private chooseDay(date: string) {
    if (findDateProblem(date, this.limits())) {
      return;
    }

    this.active = date;
    this.hovered = undefined;
    this.show('days');

    if (this.isRange && !this.pending) {
      this.pending = date;

      return;
    }

    const value = writeRange(toRange(this.pending ?? date, date), this.isRange);
    const hasChanged = value !== this.value;
    this.pending = undefined;
    this.chosenValue = value;
    this.value = value;

    if (hasChanged) {
      this.zweChange.emit({ value });
    }

    this.zweChoose.emit({ value });
  }
}
