import type { CheckedFormState, ChoiceElement } from '@models/form.model';

/** The browser's own message for a required field without a value, in the language of the browser. */
export function requiredMessage(type: 'checkbox' | 'radio') {
  const input = document.createElement('input');
  input.type = type;
  input.name = type;
  input.required = true;

  return input.validationMessage;
}

/** Gives the form the value and the validity of a field that is either checked or not. */
export function updateCheckedForm(
  internals: ElementInternals,
  input: HTMLInputElement | undefined,
  { value, isChecked, isRequired, isOff }: CheckedFormState,
) {
  internals.setFormValue(
    isChecked && !isOff ? (value ?? 'on') : null,
    isChecked ? 'checked' : 'unchecked',
  );

  if (isRequired && !isChecked && !isOff) {
    internals.setValidity(
      { valueMissing: true },
      requiredMessage('checkbox'),
      input,
    );
  } else {
    internals.setValidity({});
  }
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
