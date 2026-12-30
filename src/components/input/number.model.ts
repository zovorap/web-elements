/** Up is 1, and down is -1. */
export type StepDirection = 1 | -1;

/** How many decimals a number has: at least `min`, with zeros at the end if needed, and at most `max`. */
export type Decimals = { min: number; max: number };

/** What decides how many decimals a number has. */
export type DecimalSettings = {
  fractionDigits?: number;
  maxFractionDigits?: number;
  currency?: string;
  step?: number;
};

/** What decides which numbers are allowed. */
export type LimitSettings = {
  min?: number;
  max?: number;
  decimals: Decimals;
};

/** What decides where a step of a number ends. */
export type StepSettings = LimitSettings & { step?: number };
