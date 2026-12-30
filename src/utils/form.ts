import type {
  CheckedFormState,
  ChoiceElement,
  FormField,
} from '@models/form.model';
import { setProblem } from '@utils/form-errors';

/** Gives the form the value and the validity of a field that is either checked or not. */
export function updateCheckedForm(
  field: FormField,
  input: HTMLInputElement | undefined,
  { value, isChecked, isRequired, isOff }: CheckedFormState,
) {
  field.internals.setFormValue(
    isChecked && !isOff ? (value ?? 'on') : null,
    isChecked ? 'checked' : 'unchecked',
  );

  setProblem(
    field,
    isRequired && !isChecked && !isOff ? 'required' : undefined,
    input,
  );
}

/** The options of a group, at any depth, but not the ones of another group inside it. */
export function optionsOf<T extends ChoiceElement>(
  group: HTMLElement,
  tag: string,
) {
  return Array.from(group.querySelectorAll<T>(tag)).filter(
    option => option.closest(group.localName) === group,
  );
}

// An option can still be a plain tag when its script loads after the one of the group.
export const isChecked = (option: ChoiceElement) =>
  option.isChecked ?? option.hasAttribute('is-checked');

export const getValue = (option: ChoiceElement) =>
  option.value ?? option.getAttribute('value') ?? 'on';
