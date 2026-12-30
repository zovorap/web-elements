import type {
  DecimalSettings,
  Decimals,
  LimitSettings,
  StepDirection,
  StepSettings,
} from './number.model';

const DEFAULT_FRACTION_DIGITS = 2;
const DEFAULT_STEP = 1;

/** The same limit as in the browser's own number formats. Lets code ask for `Infinity`. */
const MAX_FRACTION_DIGITS = 100;

/** Decimals to calculate with, besides the ones that people see. Enough for every number that code can set. */
const EXTRA_DIGITS = 20;

/** The smallest difference that people can see, counted in these extra decimals. */
const UNIT = 10n ** BigInt(EXTRA_DIGITS);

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
   * Rounds a number to the highest number of decimals, and adds zeros up to the lowest. Anything else becomes empty.
   * Works with the digits and not with a JavaScript number, which can't hold long ones exactly.
   */
  format(text: string, { min, max }: Decimals): string {
    const digits = this.wholeDigits(max);
    const number = this.withoutExponent(text.trim());

    if (number === '') {
      return '';
    }

    const [whole, fraction = ''] = number.replace('-', '').split('.');
    const kept = fraction.slice(0, digits).padEnd(digits, '0');
    const isRoundedUp = (fraction[digits] ?? '0') >= '5';

    const rounded = BigInt(whole + kept) + (isRoundedUp ? 1n : 0n);

    return this.print(
      number.startsWith('-') ? -rounded : rounded,
      digits,
      this.wholeDigits(min),
    );
  }

  /**
   * Returns the nearest allowed number, with its decimals. A limit can have more decimals than the number may have,
   * and rounding it like any other number could end up outside of it.
   */
  limit(value: string, settings: LimitSettings): string {
    const { min, max } = settings.decimals;
    const digits = this.wholeDigits(max);
    const text = this.format(value, settings.decimals);
    const { lowest, highest } = this.limits(settings);

    const isImpossible =
      lowest !== undefined && highest !== undefined && highest < lowest;

    if (text === '' || isImpossible) {
      return text;
    }

    const number = BigInt(this.formatFixed(text, digits).replace('.', ''));

    if (highest !== undefined && number > highest) {
      return this.print(highest, digits, this.wholeDigits(min));
    }

    if (lowest !== undefined && number < lowest) {
      return this.print(lowest, digits, this.wholeDigits(min));
    }

    return text;
  }

  /**
   * Returns the next number up or down, like the browser's own number field: the steps start at `min`, or else at 0,
   * and a number between two steps goes to the nearest one in that direction. An empty value counts as 0.
   * Calculates with whole numbers, because 0.1 + 0.2 is not 0.3 in JavaScript.
   */
  step(value: string, direction: StepDirection, settings: StepSettings) {
    const digits = this.wholeDigits(settings.decimals.max);
    const limits = this.limits(settings);

    const lowest =
      limits.lowest === undefined ? undefined : limits.lowest * UNIT;

    const base = lowest ?? 0n;

    const rounded = this.formatFixed(
      String(this.stepSize(settings.step)),
      digits,
    );

    const size = (BigInt(rounded.replace('.', '')) || 1n) * UNIT;

    const highest =
      limits.highest === undefined
        ? undefined
        : base + divideDown(limits.highest * UNIT - base, size) * size;

    if (lowest !== undefined && highest !== undefined && highest < lowest) {
      return value;
    }

    const start = this.exact(value, digits) ?? 0n;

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

    return this.print(
      next / UNIT,
      digits,
      this.wholeDigits(settings.decimals.min),
    );
  }

  /** The symbol of a currency such as `EUR`, or the code itself if the browser doesn't know it. */
  currencySymbol(currency: string): string {
    const symbol = this.currencyFormat(currency)
      ?.formatToParts(0)
      .find(({ type }) => type === 'currency');

    return symbol?.value ?? currency;
  }

  /**
   * How many decimals a number has. Without a highest number, it always has the same number of them.
   * With one, it has only the decimals that it needs, unless the page also asks for a lowest number.
   */
  decimals(settings: DecimalSettings): Decimals {
    const { fractionDigits, maxFractionDigits, currency, step } = settings;

    // Frameworks can pass on null for a missing one.
    const highest = maxFractionDigits ?? undefined;

    if (highest === undefined) {
      const fixed = fractionDigits ?? this.fractionDigits(currency, step);

      return { min: fixed, max: fixed };
    }

    const max = Math.min(highest, MAX_FRACTION_DIGITS);

    return { min: Math.min(fractionDigits ?? 0, max), max };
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

  /** The lowest and the highest number with the allowed decimals, in units of the last one, such as cents. */
  private limits({ min, max, decimals }: LimitSettings) {
    const digits = this.wholeDigits(decimals.max);
    const lowest = this.exact(min, digits);
    const highest = this.exact(max, digits);

    return {
      lowest: lowest === undefined ? undefined : divideUp(lowest, UNIT),
      highest: highest === undefined ? undefined : divideDown(highest, UNIT),
    };
  }

  /** A number as a whole one, with the extra decimals. Undefined if it is not a number. */
  private exact(number: string | number | undefined, digits: number) {
    const text = this.formatFixed(String(number), digits + EXTRA_DIGITS);

    return text === '' ? undefined : BigInt(text.replace('.', ''));
  }

  /** Always with the same number of decimals, so that all of its digits together are a whole number. */
  private formatFixed(text: string, digits: number) {
    return this.format(text, { min: digits, max: digits });
  }

  private wholeDigits(fractionDigits: number) {
    return Math.max(0, Math.trunc(fractionDigits) || 0);
  }

  /** Falls back like the browser does, when the step is missing or makes no sense. */
  private stepSize(step?: number) {
    return step && step > 0 && Number.isFinite(step) ? step : DEFAULT_STEP;
  }

  /** Writes a number of the smallest units, such as cents, with its decimals. Leaves out zeros after `minDigits`. */
  private print(units: bigint, digits: number, minDigits: number) {
    const isNegative = units < 0n;

    const text = (isNegative ? -units : units)
      .toString()
      .padStart(digits + 1, '0');

    const split = text.length - digits;
    let end = text.length;

    while (end > split + minDigits && text[end - 1] === '0') {
      end--;
    }

    return (
      (isNegative ? '-' : '') +
      text.slice(0, split) +
      (end > split ? `.${text.slice(split, end)}` : '')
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
