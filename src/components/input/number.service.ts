import type { StepDirection, StepSettings } from './number.model';

const DEFAULT_FRACTION_DIGITS = 2;
const DEFAULT_STEP = 1;

/** Decimals to calculate with, besides the ones that people see. Enough for every number that code can set. */
const EXTRA_DIGITS = 20;

/** Divides and rounds down, also below zero, where BigInt rounds up. */
const divideDown = (number: bigint, by: bigint) =>
  number / by - (number % by < 0n ? 1n : 0n);

const divideUp = (number: bigint, by: bigint) => -divideDown(-number, by);

/** Numbers as people type them, always with a dot. Only for `zwe-input`, not for apps. It keeps no state. */
class NumberService {
  /** Whether a text is a number, or can become one with more typing, such as `-` or `12.`. */
  canBeNumber(text: string): boolean {
    return /^-?\d*\.?\d*$/.test(text);
  }

  /** Turns what is typed so far into a number: `12.` is 12, and `-` is still nothing. */
  toValue(text: string): string {
    if (!/\d/.test(text)) {
      return '';
    }

    return text.replace(/\.$/, '').replace(/^(-?)\./, '$10.');
  }

  /**
   * Rounds a number to a fixed number of decimals. Anything else becomes empty.
   * Works with the digits and not with a JavaScript number, which can't hold long ones exactly.
   */
  format(text: string, fractionDigits: number): string {
    const digits = this.wholeDigits(fractionDigits);
    const number = this.withoutExponent(text.trim());

    if (number === '') {
      return '';
    }

    const [whole, fraction = ''] = number.replace('-', '').split('.');
    const kept = fraction.slice(0, digits).padEnd(digits, '0');
    const isRoundedUp = (fraction[digits] ?? '0') >= '5';

    const rounded = BigInt(whole + kept) + (isRoundedUp ? 1n : 0n);

    return this.print(number.startsWith('-') ? -rounded : rounded, digits);
  }

  /** Returns the nearest allowed number. */
  limit(value: string, min?: number, max?: number): string {
    if (value === '') {
      return value;
    }

    if (max !== undefined && Number(value) > max) {
      return String(max);
    }

    if (min !== undefined && Number(value) < min) {
      return String(min);
    }

    return value;
  }

  /**
   * Returns the next number up or down, like the browser's own number field: the steps start at `min`, or else at 0,
   * and a number between two steps goes to the nearest one in that direction. An empty value counts as 0.
   * Calculates with whole numbers, because 0.1 + 0.2 is not 0.3 in JavaScript.
   */
  step(value: string, direction: StepDirection, settings: StepSettings) {
    const digits = this.wholeDigits(settings.fractionDigits);
    // The smallest difference that people can see.
    const unit = 10n ** BigInt(EXTRA_DIGITS);

    const exact = (number?: string | number) => {
      const text = this.format(String(number), digits + EXTRA_DIGITS);

      return text === '' ? undefined : BigInt(text.replace('.', ''));
    };

    const min = exact(settings.min);
    const max = exact(settings.max);
    const lowest = min === undefined ? undefined : divideUp(min, unit) * unit;
    const base = lowest ?? 0n;

    const rounded = this.format(String(this.stepSize(settings.step)), digits);
    const size = (BigInt(rounded.replace('.', '')) || 1n) * unit;

    const highest =
      max === undefined
        ? undefined
        : base + divideDown(divideDown(max, unit) * unit - base, size) * size;

    if (lowest !== undefined && highest !== undefined && highest < lowest) {
      return value;
    }

    const start = exact(value) ?? 0n;

    const steps =
      direction > 0
        ? divideDown(start - base, size) + 1n
        : divideUp(start - base, size) - 1n;

    let next = base + steps * size;

    if (highest !== undefined && next > highest) {
      next = highest;
    }

    if (lowest !== undefined && next < lowest) {
      next = lowest;
    }

    const isBackwards = direction > 0 ? next < start : next > start;

    // For example up from 10, when 9 is the last step before the highest number.
    if (value !== '' && isBackwards) {
      return value;
    }

    return this.print(next / unit, digits);
  }

  /** The symbol of a currency such as `EUR`, or the code itself if the browser doesn't know it. */
  currencySymbol(currency: string): string {
    const symbol = this.currencyFormat(currency)
      ?.formatToParts(0)
      .find(({ type }) => type === 'currency');

    return symbol?.value ?? currency;
  }

  /**
   * How many decimals a number gets by default. Some currencies have none, such as the yen.
   * A step with more decimals needs all of them.
   */
  fractionDigits(currency?: string, step?: number): number {
    const format = currency ? this.currencyFormat(currency) : undefined;

    const [, stepDecimals = ''] = this.withoutExponent(
      String(this.stepSize(step)),
    ).split('.');

    return Math.max(
      format?.resolvedOptions().maximumFractionDigits ??
        DEFAULT_FRACTION_DIGITS,
      stepDecimals.replace(/0+$/, '').length,
    );
  }

  private wholeDigits(fractionDigits: number) {
    return Math.max(0, Math.trunc(fractionDigits) || 0);
  }

  /** Falls back like the browser does, when the step is missing or makes no sense. */
  private stepSize(step?: number) {
    return step && step > 0 && Number.isFinite(step) ? step : DEFAULT_STEP;
  }

  /** Writes a number of the smallest units, such as cents, with its decimals. */
  private print(units: bigint, digits: number) {
    const isNegative = units < 0n;

    const text = (isNegative ? -units : units)
      .toString()
      .padStart(digits + 1, '0');

    const split = text.length - digits;

    return (
      (isNegative ? '-' : '') +
      text.slice(0, split) +
      (digits > 0 ? `.${text.slice(split)}` : '')
    );
  }

  private currencyFormat(currency: string) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol',
      });
    } catch {
      return undefined;
    }
  }

  /** Code can also set numbers such as 1e-7. */
  private withoutExponent(text: string) {
    if (this.canBeNumber(text)) {
      return this.toValue(text);
    }

    const number = Number(text);

    if (!Number.isFinite(number)) {
      return '';
    }

    // Above this, toFixed returns an exponent again, but then there are no decimals either.
    return Math.abs(number) >= 1e21
      ? BigInt(number).toString()
      : number.toFixed(20);
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const numberService = new NumberService();
export type { NumberService };
