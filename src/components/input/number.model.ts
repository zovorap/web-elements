/** Up is 1, and down is -1. */
export type StepDirection = 1 | -1;

/** What decides where a step of a number ends. */
export type StepSettings = {
  step?: number;
  min?: number;
  max?: number;
  fractionDigits: number;
};
