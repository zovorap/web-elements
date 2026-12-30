const DEFAULT_FRACTION_DIGITS = 2;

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
    const digits = Math.max(0, Math.trunc(fractionDigits) || 0);
    const number = this.withoutExponent(text.trim());

    if (number === '') {
      return '';
    }

    const [whole, fraction = ''] = number.replace('-', '').split('.');
    const kept = fraction.slice(0, digits).padEnd(digits, '0');
    const isRoundedUp = (fraction[digits] ?? '0') >= '5';

    const rounded = (BigInt(whole + kept) + (isRoundedUp ? 1n : 0n))
      .toString()
      .padStart(digits + 1, '0');

    const split = rounded.length - digits;
    const sign = number.startsWith('-') && /[1-9]/.test(rounded) ? '-' : '';

    return (
      sign +
      rounded.slice(0, split) +
      (digits > 0 ? `.${rounded.slice(split)}` : '')
    );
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

  /** The symbol of a currency such as `EUR`, or the code itself if the browser doesn't know it. */
  currencySymbol(currency: string): string {
    const symbol = this.currencyFormat(currency)
      ?.formatToParts(0)
      .find(({ type }) => type === 'currency');

    return symbol?.value ?? currency;
  }

  /** How many decimals a number gets by default. Some currencies have none, such as the yen. */
  fractionDigits(currency?: string): number {
    const format = currency ? this.currencyFormat(currency) : undefined;

    return (
      format?.resolvedOptions().maximumFractionDigits ?? DEFAULT_FRACTION_DIGITS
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
