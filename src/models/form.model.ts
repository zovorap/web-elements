/** Whether the options of a group are below each other or next to each other. */
export type Orientation = 'column' | 'row';

/** What a checkbox or a toggle tells the form around it. `isOff` means disabled, for whatever reason. */
export type CheckedFormState = {
  value: string;
  isChecked: boolean;
  isRequired: boolean;
  isOff: boolean;
};

/** A checkbox or a radio button, as far as its group needs to know it. */
export type ChoiceElement = HTMLElement & {
  isChecked: boolean;
  isDisabled: boolean;
  value: string;
};
