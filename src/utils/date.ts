// Dates without a time are texts such as `2026-12-31` here, which also sort in the right order. They are only turned
// into a `Date` to calculate, and always in UTC, where every day has 24 hours.

import type {
  DateLimits,
  DateProblem,
  DateRange,
} from '@models/calendar.model';

const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The first and the last date that fit the pattern. */
export const FIRST_DATE = '0001-01-01';
export const LAST_DATE = '9999-12-31';

export const DAYS_IN_WEEK = 7;

/** Where the week starts on another day than Monday, for browsers that don't tell. From the CLDR of Unicode. */
const SUNDAY_REGIONS =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';
const SATURDAY_REGIONS = 'AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';

/** The calendar and the digits that `yyyy-mm-dd` also has, and the time zone that `toUtc` uses. */
const BASE: Intl.DateTimeFormatOptions = {
  calendar: 'gregory',
  numberingSystem: 'latn',
  timeZone: 'UTC',
};

type LocaleWithWeek = Intl.Locale & {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
};

const pad = (number: number, length: number) =>
  String(number).padStart(length, '0');

/** Returns nothing for a date that doesn't exist, such as the 30th of February. */
export function toIsoDate(
  year: number,
  month: number,
  day: number,
): string | undefined {
  if (year < 1 || month < 1 || day < 1 || day > daysInMonth(year, month)) {
    return undefined;
  }

  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** How many days a month has, from 1 to 12, or 0 if there is no such month. */
export function daysInMonth(year: number, month: number): number {
  if (month < 1 || month > 12) {
    return 0;
  }

  if (month === 2) {
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

    return isLeapYear ? 29 : 28;
  }

  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** Whether it is an existing date with the pattern `yyyy-mm-dd`. */
export function isIsoDate(text: unknown): text is string {
  const match = typeof text === 'string' && PATTERN.exec(text);

  return !!match && !!toIsoDate(+match[1], +match[2], +match[3]);
}

/** The date, or nothing if it is not one. For limits, which can be missing or wrong. */
export const validDate = (text?: string) =>
  isIsoDate(text) ? text : undefined;

/** The start of the day in UTC, for calculating and for `Intl` with the time zone UTC. */
export const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);

export const yearOf = (date: string) => Number(date.slice(0, 4));

export const monthOf = (date: string) => Number(date.slice(5, 7));

export const dayOf = (date: string) => Number(date.slice(8));

/** Returns the date itself, or the nearest one between the limits. */
export function limitDate(
  date: string,
  min = FIRST_DATE,
  max = LAST_DATE,
): string {
  if (date < min) {
    return min;
  }

  return date > max ? max : date;
}

export function addDays(date: string, days: number): string {
  const result = toUtc(date);
  result.setUTCDate(result.getUTCDate() + days);
  const year = result.getUTCFullYear();

  if (year < 1) {
    return FIRST_DATE;
  }

  return year > 9999 ? LAST_DATE : result.toISOString().slice(0, 10);
}

/** The same day of another month, or the last one if that month is shorter. */
export function addMonths(date: string, months: number): string {
  const count = yearOf(date) * 12 + monthOf(date) - 1 + months;
  const year = Math.floor(count / 12);
  const month = count - year * 12 + 1;

  if (year < 1) {
    return FIRST_DATE;
  }

  if (year > 9999) {
    return LAST_DATE;
  }

  const day = Math.min(dayOf(date), daysInMonth(year, month));

  return toIsoDate(year, month, day) as string;
}

/** From 1 for Monday to 7 for Sunday, as in `Intl`. */
export const weekdayOf = (date: string) =>
  toUtc(date).getUTCDay() || DAYS_IN_WEEK;

/** How many days the date is after the start of its week. */
export const daysIntoWeek = (date: string, firstDayOfWeek: number) =>
  (weekdayOf(date) - firstDayOfWeek + DAYS_IN_WEEK) % DAYS_IN_WEEK;

/** Today on the clock of the person, whatever the date is in UTC. */
export function today(): string {
  const now = new Date();

  return toIsoDate(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
  ) as string;
}

const SEPARATOR = '/';

/** Puts two dates in the right order. */
export const toRange = (one: string, other: string): DateRange =>
  one <= other ? { start: one, end: other } : { start: other, end: one };

/** Reads the value of a calendar: a date, or two with a slash in between. A single date is a range of one day. */
export function readRange(
  value: string | undefined,
  isRange: boolean,
): DateRange | undefined {
  const dates = (value ?? '').split(SEPARATOR);

  if (dates.length !== (isRange ? 2 : 1) || !dates.every(isIsoDate)) {
    return undefined;
  }

  return toRange(dates[0], dates.at(-1) as string);
}

export const writeRange = ({ start, end }: DateRange, isRange: boolean) =>
  isRange ? `${start}${SEPARATOR}${end}` : start;

/** Why people can't choose a date, or nothing if they can. */
export function findDateProblem(
  date: string,
  { min, max, disabledDates }: DateLimits,
): DateProblem | undefined {
  if (date < (validDate(min) ?? date)) {
    return 'minDate';
  }

  if (date > (validDate(max) ?? date)) {
    return 'maxDate';
  }

  const isDisabled =
    typeof disabledDates === 'function'
      ? disabledDates(date)
      : !!disabledDates?.includes(date);

  return isDisabled ? 'disabledDate' : undefined;
}

/** The same for a period. Only its first and last day count, so it can go over disabled dates. */
export const findRangeProblem = (
  { start, end }: DateRange,
  limits: DateLimits,
) => findDateProblem(start, limits) ?? findDateProblem(end, limits);

const isLocale = (locale?: string | null): locale is string => {
  try {
    return !!locale && Intl.getCanonicalLocales(locale).length > 0;
  } catch {
    return false;
  }
};

/** The language around an element, also outside the shadow DOM that it is in. */
function pageLanguage(element: Element): string | undefined {
  const closest = element.closest('[lang]')?.getAttribute('lang');
  const root = element.getRootNode();

  if (closest || !(root instanceof ShadowRoot)) {
    return closest ?? undefined;
  }

  return pageLanguage(root.host);
}

/**
 * The language and region for dates: what the app asks for, or else the language of the page. If that has no region,
 * such as `en`, the region comes from the browser, because it decides whether the day or the month is first.
 */
export function findLocale(element: Element, wanted?: string): string {
  if (isLocale(wanted)) {
    return wanted;
  }

  const page = pageLanguage(element);

  if (!isLocale(page)) {
    return navigator.language;
  }

  const { language, region } = new Intl.Locale(page);

  const own = navigator.languages.find(
    each => isLocale(each) && new Intl.Locale(each).language === language,
  );

  return region || !own ? page : own;
}

/** From 1 for Monday to 7 for Sunday. */
export function findFirstDayOfWeek(locale: string, wanted?: number): number {
  if (wanted && wanted >= 1 && wanted <= DAYS_IN_WEEK) {
    return Math.floor(wanted);
  }

  const details = new Intl.Locale(locale) as LocaleWithWeek;
  const week = details.getWeekInfo?.() ?? details.weekInfo;

  return week?.firstDay ?? firstDayOfRegion(details.maximize().region);
}

/** What `findFirstDayOfWeek` uses in browsers that don't know it. */
export function firstDayOfRegion(region = ''): number {
  if (region && SUNDAY_REGIONS.includes(region)) {
    return 7;
  }

  return region && SATURDAY_REGIONS.includes(region) ? 6 : 1;
}

/** Writes dates in words. Give it the result of `toUtc`. */
export const dateFormatter = (
  locale: string,
  options: Intl.DateTimeFormatOptions,
) => new Intl.DateTimeFormat(locale, { ...BASE, ...options });
