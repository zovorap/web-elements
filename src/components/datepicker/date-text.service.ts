import type { DateRange } from '@models/calendar.model';
import {
  dateFormatter,
  dayOf,
  monthOf,
  toIsoDate,
  toRange,
  toUtc,
  writeRange,
  yearOf,
} from '@utils/date';
import type { DateField, DateFormat } from './date-text.model';

const LENGTHS: Record<DateField, number> = { day: 2, month: 2, year: 4 };
const YEAR_FIRST: DateField[] = ['year', 'month', 'day'];
const RANGE_SEPARATOR = ' – ';

/** A year of two digits is at most this far in the future. Otherwise it is in the century before. */
const YEARS_AHEAD = 20;

const isField = (type: string): type is DateField => type in LENGTHS;

/** The digits of Arabic and Persian keyboards. */
const toLatinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit =>
    String((digit.codePointAt(0) ?? 0) & 0xf),
  );

/** The words for year, month and day right after a number, as in `2026年12月31日`. */
const DATE_WORDS = /(?<=\d\s*)[年月日号년월일]/g;

/** Vowels that Thai and Lao write before the first consonant of a word. */
const LEADING_VOWELS = /^[\u0e40-\u0e44\u0ec0-\u0ec4]/;

/** Reads and writes dates as people type them. Only for `zwe-datepicker`, not for apps. It keeps no state but a cache. */
class DateTextService {
  private readonly formats = new Map<string, DateFormat>();

  formatOf(locale: string): DateFormat {
    let format = this.formats.get(locale);

    if (!format) {
      format = this.findFormat(locale);
      this.formats.set(locale, format);
    }

    return format;
  }

  /** What an empty field shows. */
  hint({ hint }: DateFormat, isRange: boolean): string {
    return isRange ? `${hint}${RANGE_SEPARATOR}${hint}` : hint;
  }

  writeDate({ parts }: DateFormat, date: string): string {
    const numbers = {
      day: dayOf(date),
      month: monthOf(date),
      year: yearOf(date),
    };

    return parts
      .map(({ field, text }) =>
        field ? String(numbers[field]).padStart(LENGTHS[field], '0') : text,
      )
      .join('');
  }

  write(format: DateFormat, { start, end }: DateRange, isRange: boolean) {
    const text = this.writeDate(format, start);

    return isRange
      ? `${text}${RANGE_SEPARATOR}${this.writeDate(format, end)}`
      : text;
  }

  /**
   * Turns a text into a value such as `2026-12-31`. Any separators are fine, or none, and so is a date that starts
   * with the year. Returns nothing if it is not a date, or not one that exists.
   */
  read(
    format: DateFormat,
    typed: string,
    { isRange, canBeShort }: { isRange: boolean; canBeShort: boolean },
  ): string | undefined {
    const text = format.parts
      .filter(part => !part.field && /\p{L}/u.test(part.text))
      .reduce(
        (rest, part) => rest.replaceAll(part.text.trim(), ' '),
        toLatinDigits(typed).replace(DATE_WORDS, ' '),
      );

    if (/\p{L}/u.test(text)) {
      return undefined;
    }

    const fields = this.fieldsOf(format);
    const count = isRange ? 2 : 1;
    let groups: string[] = text.match(/\d+/g) ?? [];

    // Without separators.
    if (groups.length <= count) {
      groups = this.split(groups.join(''), fields, count);
    }

    if (groups.length !== count * fields.length) {
      return undefined;
    }

    const start = this.toDate(groups.slice(0, 3), fields, canBeShort);
    const end = this.toDate(groups.slice(-3), fields, canBeShort);

    return start && end ? writeRange(toRange(start, end), isRange) : undefined;
  }

  /**
   * What comes after the text by itself, such as the slash after a day of two digits. Number keys on phones often have
   * no separators. Returns an empty text if there is nothing to add.
   */
  nextSeparator(format: DateFormat, text: string, isRange: boolean): string {
    const parts = isRange
      ? [...format.parts, { text: RANGE_SEPARATOR }, ...format.parts]
      : format.parts;

    let rest = text;

    for (const [index, part] of parts.entries()) {
      const length = part.field ? LENGTHS[part.field] : part.text.length;
      const typed = rest.slice(0, length);

      if (part.field ? !/^\d+$/.test(typed) : typed !== part.text) {
        return '';
      }

      rest = rest.slice(length);

      if (!rest) {
        return part.field && typed.length === length
          ? this.separatorAfter(parts, index)
          : '';
      }
    }

    return '';
  }

  /** The texts up to the next number, or nothing after the last number. */
  private separatorAfter(parts: DateFormat['parts'], index: number) {
    const after = parts.slice(index + 1);
    const next = after.findIndex(({ field }) => field);

    return after
      .slice(0, Math.max(next, 0))
      .map(({ text }) => text)
      .join('');
  }

  private fieldsOf({ parts }: DateFormat): DateField[] {
    return parts.flatMap(({ field }) => field ?? []);
  }

  /** Cuts digits without separators into days, months and years. The years can have two digits. */
  private split(digits: string, fields: DateField[], count: number) {
    const yearLength = digits.length / count - LENGTHS.day - LENGTHS.month;

    if (yearLength !== 2 && yearLength !== LENGTHS.year) {
      return [];
    }

    const groups: string[] = [];
    let start = 0;

    for (let index = 0; index < count * fields.length; index++) {
      const field = fields[index % fields.length];
      const length = field === 'year' ? yearLength : LENGTHS[field];
      groups.push(digits.slice(start, start + length));
      start += length;
    }

    return groups;
  }

  private toDate(groups: string[], fields: DateField[], canBeShort: boolean) {
    // Nobody starts a date with the year and then the day.
    const order = groups[0].length === LENGTHS.year ? YEAR_FIRST : fields;
    const textOf = (field: DateField) => groups[order.indexOf(field)];
    const isShort = textOf('year').length === 2;

    if (
      textOf('day').length > LENGTHS.day ||
      textOf('month').length > LENGTHS.month ||
      (textOf('year').length !== LENGTHS.year && !(isShort && canBeShort))
    ) {
      return undefined;
    }

    const year = Number(textOf('year'));

    return toIsoDate(
      isShort ? this.toFullYear(year) : year,
      Number(textOf('month')),
      Number(textOf('day')),
    );
  }

  private toFullYear(year: number) {
    const latest = new Date().getFullYear() + YEARS_AHEAD;

    return latest - ((((latest - year) % 100) + 100) % 100);
  }

  private findFormat(locale: string): DateFormat {
    const parts = dateFormatter(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
      .formatToParts(toUtc('2026-12-31'))
      .filter(({ type }) => isField(type) || type === 'literal')
      .map(({ type, value }) => ({
        field: isField(type) ? type : undefined,
        // Without the invisible marks for right-to-left text.
        text: isField(type) ? '' : value.replace(/[\u200e\u200f]/g, ''),
      }));

    const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });

    const hint = parts
      .map(({ field, text }) => {
        if (!field) {
          return text;
        }

        const name = names.of(field) || field;
        const [letter] = name.replace(LEADING_VOWELS, '');

        return letter.repeat(LENGTHS[field]);
      })
      .join('');

    return { parts, hint };
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const dateTextService = new DateTextService();
export type { DateTextService };
