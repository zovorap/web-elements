import type { FieldVariant } from '@models/field.model';
import type { LabelTooltipOptions } from '@models/tooltip.model';

/** Whether the options of a group are below each other or next to each other. */
export type Orientation = 'column' | 'row';

/** Whether the label of a checkbox or a toggle is before or after it, in reading direction. */
export type LabelPosition = 'start' | 'end';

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

/** What the form elements check themselves. */
export type FormErrorType =
  | 'required'
  | 'email'
  | 'url'
  | 'min'
  | 'max'
  | 'maxLength'
  | 'date'
  | 'minDate'
  | 'maxDate'
  | 'disabledDate';

/** Something that is wrong with a field, for example what a server answered. */
export type FormError = {
  /** The key of its text in `errorMessages`. */
  type: string;
  /** The text to show when there is none for the type. */
  message?: string;
};

/** Texts for errors, by type: the types that the elements check, and any others that the page uses. */
export type FormErrorMessages = Partial<Record<FormErrorType, string>> &
  Record<string, string>;

/** The settings of all form elements. */
export type FormSettings = {
  /** Texts for errors, for example in another language. */
  errorMessages?: FormErrorMessages;
  /** The look of all fields that have no `variant` of their own. */
  fieldVariant?: FieldVariant;
};

/** A form element, as far as the code for errors needs to know it. */
export type FormField = {
  el: HTMLElement;
  internals: ElementInternals;
  /** Errors from the page. */
  errors?: string | FormError[];
  errorMessages?: FormErrorMessages;
  /** What the element itself found, also while people don't see it yet. */
  problem?: FormErrorType;
  /** Whether people see the problem. */
  isErrorVisible: boolean;
  min?: number | string;
  max?: number | string;
  maxLength?: number;
  /** What `{min}` and the like become in the texts for errors, if that is not the property itself. */
  errorValues?: Record<string, string>;
};

/** A form element with a label, as far as the code for its tooltip needs to know it. */
export type LabelledElement = {
  el: HTMLElement;
  /** What the icon next to the label explains. */
  tooltip?: string | LabelTooltipOptions;
};

/** A field with a label and a box, as far as the code that all of them share needs to know it. */
export type FieldElement = FormField &
  LabelledElement & {
    label: string;
    variant?: FieldVariant;
    isDisabled: boolean;
    isFieldsetDisabled: boolean;
    isReadonly?: boolean;
    isRequired: boolean;
    /** Whether there is a label inside the tag. */
    hasLabelContent: boolean;
  };

/** A field that people type in. */
export type TextFieldElement = FieldElement & {
  value: string;
  min?: number;
  max?: number;
  hasCounter: boolean;
  isReadonly: boolean;
};
