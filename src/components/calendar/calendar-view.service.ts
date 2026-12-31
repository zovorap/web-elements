import type { DateLimits } from '@models/calendar.model';
import {
  DAYS_IN_WEEK,
  addDays,
  addMonths,
  dateFormatter,
  daysIntoWeek,
  findDateProblem,
  limitDate,
  monthOf,
  toUtc,
  validDate,
  yearOf,
} from '@utils/date';
import type { CalendarCell, CalendarView } from './calendar-view.model';

/** Always the same number, so that the calendar keeps its height. */
const WEEKS = 6;
const MONTHS_IN_YEAR = 12;
const YEARS_IN_PAGE = 24;

/** How many cells a line has. */
const COLUMNS: Record<CalendarView, number> = {
  days: DAYS_IN_WEEK,
  months: 3,
  years: 4,
};

/** How many months the arrow buttons and the Page keys move. */
const PAGE_MONTHS: Record<CalendarView, number> = {
  days: 1,
  months: MONTHS_IN_YEAR,
  years: MONTHS_IN_YEAR * YEARS_IN_PAGE,
};

type KeyOptions = {
  view: CalendarView;
  firstDayOfWeek: number;
  isRightToLeft: boolean;
  isShift: boolean;
};

/** Knows what is in the grid of a calendar and where the keys go. Only for `zwe-calendar`. It keeps no state. */
class CalendarViewService {
  /** The lines of the grid around a date. */
  rows(
    view: CalendarView,
    active: string,
    limits: DateLimits,
    { locale, firstDayOfWeek }: { locale: string; firstDayOfWeek: number },
  ): CalendarCell[][] {
    const cells =
      view === 'days'
        ? this.days(active, limits, locale, firstDayOfWeek)
        : this.periods(view, active, limits, locale);

    const columns = COLUMNS[view];

    return Array.from({ length: cells.length / columns }, (_, row) =>
      cells.slice(row * columns, (row + 1) * columns),
    );
  }

  /** What a cell stands for: two dates with the same period are in the same cell. */
  cellPeriod(view: CalendarView, date: string): string {
    return date.slice(0, { days: 10, months: 7, years: 4 }[view]);
  }

  /** Where the arrow buttons go, or nothing if everything there is outside the limits. */
  turnPage(
    view: CalendarView,
    active: string,
    direction: 1 | -1,
    limits: DateLimits,
  ): string | undefined {
    const date = this.limit(
      addMonths(active, direction * PAGE_MONTHS[view]),
      limits,
    );

    return this.pageOf(view, date) === this.pageOf(view, active)
      ? undefined
      : date;
  }

  /** The date that a key goes to, or nothing if it is another key. */
  dateAfterKey(
    key: string,
    active: string,
    { view, firstDayOfWeek, isRightToLeft, isShift }: KeyOptions,
  ): string | undefined {
    const columns = COLUMNS[view];

    const column =
      view === 'days'
        ? daysIntoWeek(active, firstDayOfWeek)
        : this.indexIn(view, active) % columns;

    const forward = isRightToLeft ? -1 : 1;

    const steps: Record<string, number> = {
      ArrowLeft: -forward,
      ArrowRight: forward,
      ArrowUp: -columns,
      ArrowDown: columns,
      Home: -column,
      End: columns - 1 - column,
    };

    if (key === 'PageUp' || key === 'PageDown') {
      const isYear = view === 'days' && isShift;
      const months = isYear ? MONTHS_IN_YEAR : PAGE_MONTHS[view];

      return addMonths(active, key === 'PageUp' ? -months : months);
    }

    if (!(key in steps)) {
      return undefined;
    }

    if (view === 'days') {
      return addDays(active, steps[key]);
    }

    return addMonths(
      active,
      steps[key] * (view === 'months' ? 1 : MONTHS_IN_YEAR),
    );
  }

  limit(date: string, { min, max }: DateLimits): string {
    return limitDate(date, validDate(min), validDate(max));
  }

  /** The first and the last year of the page that a date is on. */
  yearsAround(date: string): [first: number, last: number] {
    const first = yearOf(date) - this.indexIn('years', date);

    return [first, first + YEARS_IN_PAGE - 1];
  }

  private indexIn(view: 'months' | 'years', date: string) {
    return view === 'months' ? monthOf(date) - 1 : yearOf(date) % YEARS_IN_PAGE;
  }

  private pageOf(view: CalendarView, date: string) {
    return view === 'years'
      ? String(this.yearsAround(date)[0])
      : date.slice(0, view === 'days' ? 7 : 4);
  }

  private days(
    active: string,
    limits: DateLimits,
    locale: string,
    firstDayOfWeek: number,
  ): CalendarCell[] {
    const month = active.slice(0, 7);
    const first = `${month}-01`;
    const start = addDays(first, -daysIntoWeek(first, firstDayOfWeek));

    const label = dateFormatter(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return Array.from({ length: WEEKS * DAYS_IN_WEEK }, (_, index) => {
      const date = addDays(start, index);

      return {
        date,
        text: String(Number(date.slice(8))),
        label: label.format(toUtc(date)),
        isOutside: !date.startsWith(month),
        isDisabled: !!findDateProblem(date, limits),
      };
    });
  }

  private periods(
    view: 'months' | 'years',
    active: string,
    limits: DateLimits,
    locale: string,
  ): CalendarCell[] {
    const isMonths = view === 'months';
    const index = this.indexIn(view, active);
    const text = dateFormatter(locale, { month: 'short' });
    const label = dateFormatter(locale, { month: 'long', year: 'numeric' });

    return Array.from(
      { length: isMonths ? MONTHS_IN_YEAR : YEARS_IN_PAGE },
      (_, each) => {
        const step = (each - index) * (isMonths ? 1 : MONTHS_IN_YEAR);
        const wanted = addMonths(active, step);
        const date = this.limit(wanted, limits);
        const year = yearOf(active) + each - index;

        return {
          date,
          text: isMonths ? text.format(toUtc(wanted)) : String(year),
          label: isMonths ? label.format(toUtc(wanted)) : String(year),
          isOutside: false,
          isDisabled:
            // There is no year 0.
            (!isMonths && year !== yearOf(wanted)) ||
            this.cellPeriod(view, date) !== this.cellPeriod(view, wanted),
        };
      },
    );
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const calendarViewService = new CalendarViewService();
export type { CalendarViewService };
