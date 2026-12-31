import type { icons } from '@constants/icon.const';

export type IconName = keyof typeof icons;

/** The parts of a solid icon. Each is a path. */
export type SolidIcon = {
  /** Is filled. */
  shape: string;
  /** Is drawn as a line, without a filling. */
  line?: string;
  /** Is cut out of the shape, so that the background shows through. */
  sign?: string;
};
