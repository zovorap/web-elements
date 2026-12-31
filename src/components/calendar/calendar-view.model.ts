/** What people choose from: the days of a month, the months of a year, or a page of years. */
export type CalendarView = 'days' | 'months' | 'years';

/** One day, month or year in the grid. */
export type CalendarCell = {
  /** The day itself, or the day to go to in that month or year. */
  date: string;
  text: string;
  /** What screen readers announce. */
  label: string;
  /** Whether it belongs to the month before or after. */
  isOutside: boolean;
  isDisabled: boolean;
};
