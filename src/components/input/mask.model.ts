/** One position of a mask: either a fixed character, or room for a character that fits the pattern. */
export type MaskPosition = {
  fixed?: string;
  pattern?: RegExp;
  /** What to show while nothing is typed here. */
  placeholder: string;
};

export type Mask = {
  positions: MaskPosition[];
  /** How many positions there are before the optional part. */
  requiredLength: number;
};

/** What is typed at each position. Undefined where nothing is, and at fixed characters. */
export type MaskCharacters = (string | undefined)[];

/** What the browser did to the text of the field. */
export type MaskEdit = {
  before: string;
  after: string;
  /** Where the caret is after it. */
  caret: number;
  /** Whether it deleted what comes after the caret, as the Delete key does. */
  isForward: boolean;
};
