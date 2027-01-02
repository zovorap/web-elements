import type { LabelPosition } from './form.model';

/** The size of a toggle. */
export type ToggleVariant = 'default' | 'small';

/** What the zweChange event of a toggle carries. */
export type ToggleChangeDetail = { isChecked: boolean };

/** The same as `LabelPosition`. Apps can already use this name. */
export type ToggleLabelPosition = LabelPosition;
