import type { LabelPosition } from './form.model';

/** What the zweChange event of a toggle carries. */
export type ToggleChangeDetail = { isChecked: boolean };

/** The same as `LabelPosition`. Apps can already use this name. */
export type ToggleLabelPosition = LabelPosition;
