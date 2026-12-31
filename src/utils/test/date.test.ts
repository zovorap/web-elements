import { afterEach, describe, expect, it, vi } from 'vitest';
import { cdp } from 'vitest/browser';
import {
  addDays,
  addMonths,
  dateFormatter,
  daysInMonth,
  daysIntoWeek,
  findDateProblem,
  findFirstDayOfWeek,
  findLocale,
  findRangeProblem,
  firstDayOfRegion,
  isIsoDate,
  limitDate,
  readRange,
  toUtc,
  today,
  weekdayOf,
  writeRange,
} from '@utils/date';

type Cdp = { send(method: string, params: object): Promise<unknown> };

const setTimeZone = (timezoneId: string) =>
  (cdp() as unknown as Cdp).send('Emulation.setTimezoneOverride', {
    timezoneId,
  });

describe('dates', () => {
  it.each([
    ['2026-12-31', true],
    ['2024-02-29', true],
    ['2000-02-29', true],
    ['2026-02-29', false],
    ['1900-02-29', false],
    ['2026-04-31', false],
    ['2026-13-01', false],
    ['2026-00-10', false],
    ['0000-01-01', false],
    ['2026-1-1', false],
    ['2026-12-31T00:00:00Z', false],
    ['', false],
    [undefined, false],
  ])('knows whether %s exists', (date, isDate) => {
    expect(isIsoDate(date)).toBe(isDate);
  });

  it('knows how long months are', () => {
    const lengths = Array.from({ length: 12 }, (_, i) =>
      daysInMonth(2026, i + 1),
    );

    expect(lengths).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
  });

  it.each([
    ['2026-12-31', 1, '2027-01-01'],
    ['2024-02-28', 1, '2024-02-29'],
    ['2026-02-28', 1, '2026-03-01'],
    ['2026-03-01', -1, '2026-02-28'],
    ['0099-12-31', 1, '0100-01-01'],
    ['0001-01-01', -1, '0001-01-01'],
    ['9999-12-31', 1, '9999-12-31'],
  ])('adds days: %s and %i', (date, days, result) => {
    expect(addDays(date, days)).toBe(result);
  });

  it.each([
    ['2026-01-31', 1, '2026-02-28'],
    ['2024-01-31', 1, '2024-02-29'],
    ['2024-02-29', 12, '2025-02-28'],
    ['2026-01-15', -1, '2025-12-15'],
    ['2026-12-31', 2, '2027-02-28'],
    ['0001-02-01', -12, '0001-01-01'],
    ['9999-02-01', 12, '9999-12-31'],
  ])('adds months: %s and %i', (date, months, result) => {
    expect(addMonths(date, months)).toBe(result);
  });

  it('knows the days of the week', () => {
    expect(weekdayOf('2026-12-31')).toBe(4);
    expect(weekdayOf('2027-01-03')).toBe(7);
    expect(daysIntoWeek('2026-12-31', 7)).toBe(4);
    expect(daysIntoWeek('2027-01-03', 1)).toBe(6);
  });

  it('limits a date', () => {
    expect(limitDate('2026-05-05', '2026-06-01')).toBe('2026-06-01');
    expect(limitDate('2026-05-05', undefined, '2026-04-01')).toBe('2026-04-01');
    expect(limitDate('2026-05-05')).toBe('2026-05-05');
  });

  it('reads and writes ranges', () => {
    const range = { start: '2026-12-24', end: '2026-12-31' };
    expect(readRange('2026-12-24/2026-12-31', true)).toEqual(range);
    expect(readRange('2026-12-31/2026-12-24', true)).toEqual(range);
    expect(readRange('2026-12-24', true)).toBeUndefined();
    expect(readRange('2026-12-24/2026-12-31', false)).toBeUndefined();
    expect(readRange(undefined, false)).toBeUndefined();
    expect(writeRange(range, true)).toBe('2026-12-24/2026-12-31');
    expect(writeRange(range, false)).toBe('2026-12-24');
  });
});

describe('time zones', () => {
  afterEach(async () => {
    vi.useRealTimers();
    await setTimeZone('');
  });

  it.each([
    // Before and after midnight in UTC.
    ['Pacific/Kiritimati', '2026-12-30T10:30:00Z', '2026-12-31'],
    ['Pacific/Pago_Pago', '2026-12-31T10:30:00Z', '2026-12-30'],
    ['America/Toronto', '2027-01-01T04:59:00Z', '2026-12-31'],
    ['America/Toronto', '2027-01-01T05:01:00Z', '2027-01-01'],
    // The clock changes, in Brazil once at midnight, so that the day started at 1:00.
    ['Europe/Amsterdam', '2026-03-29T01:00:00Z', '2026-03-29'],
    ['Europe/Amsterdam', '2026-10-25T01:00:00Z', '2026-10-25'],
    ['America/Sao_Paulo', '2018-11-04T03:00:00Z', '2018-11-04'],
  ])('knows today in %s at %s', async (zone, time, date) => {
    await setTimeZone(zone);
    vi.useFakeTimers({ now: new Date(time), toFake: ['Date'] });
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone);
    expect(today()).toBe(date);
  });

  it.each([
    'Pacific/Kiritimati',
    'Pacific/Pago_Pago',
    'America/Toronto',
    'Europe/Amsterdam',
    'America/Sao_Paulo',
  ])('has every day of two years once in %s', async zone => {
    await setTimeZone(zone);
    const format = dateFormatter('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    let date = '2018-01-01';

    for (let i = 0; i < 730; i++) {
      expect(format.format(toUtc(date))).toBe(date);
      expect(addDays(addDays(date, 1), -1)).toBe(date);
      expect(weekdayOf(date)).toBe((i % 7) + 1);
      date = addDays(date, 1);
    }

    expect(date).toBe('2020-01-01');
  });
});

describe('limits', () => {
  it('finds why a date is not possible', () => {
    const limits = {
      min: '2026-12-10',
      max: '2026-12-20',
      disabledDates: '2026-12-12 2026-12-13',
    };
    expect(findDateProblem('2026-12-09', limits)).toBe('minDate');
    expect(findDateProblem('2026-12-10', limits)).toBeUndefined();
    expect(findDateProblem('2026-12-13', limits)).toBe('disabledDate');
    expect(findDateProblem('2026-12-21', limits)).toBe('maxDate');
    expect(findDateProblem('2026-12-21', { max: 'soon' })).toBeUndefined();
    expect(
      findDateProblem('2026-12-21', { disabledDates: ['2026-12-21'] }),
    ).toBe('disabledDate');
    expect(
      findDateProblem('2026-12-21', { disabledDates: d => d.endsWith('21') }),
    ).toBe('disabledDate');
  });

  it('only looks at the ends of a range', () => {
    const limits = { disabledDates: '2026-12-12' };
    expect(
      findRangeProblem({ start: '2026-12-11', end: '2026-12-13' }, limits),
    ).toBeUndefined();
    expect(
      findRangeProblem({ start: '2026-12-11', end: '2026-12-12' }, limits),
    ).toBe('disabledDate');
  });
});

describe('language', () => {
  it.each([
    ['en-US', 7],
    ['en-CA', 7],
    ['nl', 1],
    ['nl-NL', 1],
    ['ar-EG', 6],
    ['pt-BR', 7],
  ])('knows the first day of the week in %s', (locale, day) => {
    expect(findFirstDayOfWeek(locale)).toBe(day);
    expect(firstDayOfRegion(new Intl.Locale(locale).maximize().region)).toBe(
      day,
    );
  });

  it('can start the week on another day', () => {
    expect(findFirstDayOfWeek('en-US', 1)).toBe(1);
    expect(findFirstDayOfWeek('en-US', 9)).toBe(7);
  });

  it('finds the language', () => {
    const box = document.createElement('div');
    const inner = document.createElement('p');
    box.attachShadow({ mode: 'open' }).append(inner);
    document.body.append(box);
    box.lang = 'nl-BE';
    expect(findLocale(inner)).toBe('nl-BE');
    expect(findLocale(inner, 'fr')).toBe('fr');
    expect(findLocale(inner, 'not a language')).toBe('nl-BE');
    // Only the browser knows the region.
    box.lang = navigator.language.slice(0, 2);
    expect(findLocale(inner)).toBe(navigator.language);
    box.lang = '!';
    expect(findLocale(inner)).toBe(navigator.language);
    box.remove();
  });
});
