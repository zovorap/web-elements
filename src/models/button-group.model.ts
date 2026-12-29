import type { Orientation } from './form.model';

/** How the options of a group look: with a box or a circle in front, or as buttons. Merged buttons have no gap. */
export type ChoiceVariant =
  | 'default'
  | 'buttons'
  | 'small-buttons'
  | 'merged-buttons'
  | 'small-merged-buttons';

/** Which sides of a button are the outside of the group. Tells it where to draw corners and lines. */
export type ButtonShape =
  'single' | `${Orientation}-${'first' | 'middle' | 'last'}`;

/** The properties of a group that decide how its options are laid out. */
export type ChoiceLayout = {
  variant: ChoiceVariant;
  orientation?: Orientation;

  /** How wide the merged buttons would be in one row. Only set while there is no room for that. */
  missingWidth?: number;
};
