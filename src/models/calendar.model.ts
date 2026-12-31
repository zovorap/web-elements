/** The first and the last day of a period, as `yyyy-mm-dd`. */
export type DateRange = { start: string; end: string };

/**
 * Dates that people can't choose: a list, a text with spaces between them, or a function that gets a date as
 * `yyyy-mm-dd` and returns whether it is one of them.
 */
export type DisabledDates = string | string[] | ((date: string) => boolean);

/** Which dates people can choose. */
export type DateLimits = {
  min?: string;
  max?: string;
  disabledDates?: DisabledDates;
};

/** Why people can't choose a date. The names are types of errors in forms. */
export type DateProblem = 'minDate' | 'maxDate' | 'disabledDate';

/** The size of a calendar. */
export type CalendarVariant = 'default' | 'small';

/** What the zweChange event of a calendar carries. */
export type CalendarChangeDetail = { value: string };
