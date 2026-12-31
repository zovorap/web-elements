import { describe, expect, it } from 'vitest';
import { dateTextService } from '@components/datepicker/date-text.service';

const read = (
  locale: string,
  text: string,
  { isRange = false, canBeShort = true } = {},
) =>
  dateTextService.read(dateTextService.formatOf(locale), text, {
    isRange,
    canBeShort,
  });

describe('format', () => {
  it.each([
    ['en-US', '12/31/2026', 'mm/dd/yyyy'],
    ['en-GB', '31/12/2026', 'dd/mm/yyyy'],
    ['en-CA', '2026-12-31', 'yyyy-mm-dd'],
    ['nl-NL', '31-12-2026', 'dd-mm-jjjj'],
    ['de-DE', '31.12.2026', 'TT.MM.JJJJ'],
    ['fr-FR', '31/12/2026', 'jj/mm/aaaa'],
    ['sv-SE', '2026-12-31', 'åååå-mm-dd'],
    ['ru', '31.12.2026', 'дд.мм.гггг'],
    ['zh-CN', '2026/12/31', '年年年年/月月/日日'],
    // Not the years of the calendars that are usual there.
    ['th', '31/12/2026', 'วว/ดด/ปปปป'],
  ])('writes a date in %s', (locale, text, hint) => {
    const format = dateTextService.formatOf(locale);
    expect(dateTextService.writeDate(format, '2026-12-31')).toBe(text);
    expect(dateTextService.hint(format, false)).toBe(hint);
  });

  it.each([
    ...['en-US', 'nl', 'de', 'ko', 'ja', 'bg', 'cs', 'hu', 'lv'],
    ...['ar-EG', 'fa-IR', 'he', 'th-TH', 'hr', 'zh-TW', 'lt'],
  ])('reads back what it writes in %s', locale => {
    const format = dateTextService.formatOf(locale);
    const range = { start: '2026-02-03', end: '2027-11-09' };
    const date = dateTextService.writeDate(format, range.start);
    expect(read(locale, date)).toBe(range.start);

    const text = dateTextService.write(format, range, true);
    expect(read(locale, text, { isRange: true })).toBe('2026-02-03/2027-11-09');
  });
});

describe('reading', () => {
  it.each([
    ['en-US', '1/2/2026', '2026-01-02'],
    ['en-GB', '1/2/2026', '2026-02-01'],
    ['en-GB', '1.2.2026', '2026-02-01'],
    ['en-GB', ' 1 2 2026 ', '2026-02-01'],
    ['en-US', '12312026', '2026-12-31'],
    ['en-US', '123126', '2026-12-31'],
    ['en-CA', '20261231', '2026-12-31'],
    ['en-US', '2026-12-31', '2026-12-31'],
    ['nl-NL', '2026-12-31', '2026-12-31'],
    ['ar-EG', '٣١/١٢/٢٠٢٦', '2026-12-31'],
    ['en-US', '2/29/2024', '2024-02-29'],
    ['ru', '1.2.2026', '2026-02-01'],
    ['ru', '31122026', '2026-12-31'],
    ['zh-CN', '2026年12月31日', '2026-12-31'],
    ['zh-CN', '20261231', '2026-12-31'],
    ['ko', '2026년 12월 31일', '2026-12-31'],
  ])('in %s, %s is %s', (locale, text, date) => {
    expect(read(locale, text)).toBe(date);
  });

  it.each([
    ['en-US', '2/29/2026'],
    ['en-US', '31/12/2026'],
    ['en-GB', '31/04/2026'],
    ['en-US', '12/31'],
    ['en-US', '12/31/202'],
    ['en-US', '12/31/2026/1'],
    ['en-US', '0/1/2026'],
    ['en-US', '12/1/0000'],
    ['en-US', 'tomorrow'],
    ['en-US', '12/31/2026 or so'],
    ['en-US', ''],
    ['sv-SE', '31-12-2026'],
  ])('in %s, %s is not a date', (locale, text) => {
    expect(read(locale, text)).toBeUndefined();
  });

  it('puts short years close to today', () => {
    const year = new Date().getFullYear();
    const short = (full: number) => String(full).slice(-2);
    expect(read('en-US', `1/1/${short(year + 20)}`)).toBe(`${year + 20}-01-01`);
    expect(read('en-US', `1/1/${short(year + 21)}`)).toBe(`${year - 79}-01-01`);
    expect(read('en-US', '1/1/26', { canBeShort: false })).toBeUndefined();
  });

  it.each([
    ['12/24/2026 – 12/31/2026', '2026-12-24/2026-12-31'],
    ['12/24/2026-12/31/2026', '2026-12-24/2026-12-31'],
    ['1224202612312026', '2026-12-24/2026-12-31'],
    ['12242026 12312026', '2026-12-24/2026-12-31'],
    ['12/31/2026 – 12/24/2026', '2026-12-24/2026-12-31'],
    ['12/24/2026', undefined],
    ['12/24/2026 – 2/30/2026', undefined],
  ])('reads the range %s', (text, value) => {
    expect(read('en-US', text, { isRange: true })).toBe(value);
  });
});

describe('separators', () => {
  it.each([
    ['en-US', '1', ''],
    ['en-US', '12', '/'],
    ['en-US', '12/3', ''],
    ['en-US', '12/31', '/'],
    ['en-US', '12/31/2026', ''],
    ['en-US', '123', ''],
    ['cs', '31', '. '],
    ['ru', '31', '.'],
    ['ko', '2026', '. '],
    ['ko', '2026. 12. 31', ''],
  ])('in %s, after %s comes "%s"', (locale, text, separator) => {
    const format = dateTextService.formatOf(locale);
    expect(dateTextService.nextSeparator(format, text, false)).toBe(separator);
  });

  it('goes on with the second date of a range', () => {
    const format = dateTextService.formatOf('en-US');
    const next = (text: string) =>
      dateTextService.nextSeparator(format, text, true);
    expect(next('12/24/2026')).toBe(' – ');
    expect(next('12/24/2026 – 12')).toBe('/');
    expect(next('12/24/2026 – 12/31/2026')).toBe('');
  });
});
