import { type FunctionalComponent, h } from '@stencil/core';
import type { FormErrorType, TextFieldElement } from '@models/form.model';
import { Field, isOff } from '@components/_internal/field/field';
import { hasErrors, setProblem } from '@utils/form-errors';

const isTooLong = ({ value, maxLength }: TextFieldElement) =>
  !!maxLength && value.length > maxLength;

/** Lets the browser check an address in a field that is not on the page. */
function isAddress(type: 'email' | 'url', value: string) {
  const input = document.createElement('input');
  input.type = type;
  input.value = value;

  return input.validity.valid;
}

function findProblem(
  field: TextFieldElement,
  type?: string,
): FormErrorType | undefined {
  const { value, min, max } = field;

  if (isOff(field) || field.isReadonly) {
    return undefined;
  }

  if (value === '') {
    return field.isRequired ? 'required' : undefined;
  }

  if ((type === 'email' || type === 'url') && !isAddress(type, value)) {
    return type;
  }

  if (type === 'number' && min !== undefined && Number(value) < min) {
    return 'min';
  }

  if (type === 'number' && max !== undefined && Number(value) > max) {
    return 'max';
  }

  return isTooLong(field) ? 'maxLength' : undefined;
}

/** Gives the form the value of a field that people type in, and tells it what is wrong. */
export function updateTextForm(
  field: TextFieldElement,
  input: HTMLElement | undefined,
  type?: string,
) {
  field.internals.setFormValue(
    isOff(field) ? null : field.value,
    // Browsers save this one with the history of the tab, where a password doesn't belong.
    type === 'password' ? null : field.value,
  );

  setProblem(field, findProblem(field, type), input);
}

/** The attributes that every input and textarea in a `TextField` gets. */
export const controlAttributes = (field: TextFieldElement) => ({
  id: 'control',
  part: 'control',
  class: 'control',
  disabled: isOff(field),
  readOnly: field.isReadonly,
  required: field.isRequired,
  // Keeps the name when a page hides the label with ::part(label).
  'aria-label': field.label || undefined,
  'aria-invalid': hasErrors(field) || isTooLong(field) ? 'true' : undefined,
  'aria-describedby': field.hasCounter ? 'errors counter' : 'errors',
});

type TextFieldProps = { field: TextFieldElement; onLabelChange: () => void };

/**
 * The label, the box, the errors and the counter of a field that people type in. The children go in the box.
 * Not an element of its own, so that nobody can use it without a field.
 */
export const TextField: FunctionalComponent<TextFieldProps> = (
  { field, onLabelChange },
  children,
) => {
  const { value, maxLength } = field;

  return (
    <Field
      field={field}
      labelAttributes={{ htmlFor: 'control' }}
      hasProblem={hasErrors(field) || isTooLong(field)}
      onLabelChange={onLabelChange}
      footer={
        field.hasCounter && (
          <div
            id="counter"
            part="counter"
            class={{ counter: true, '--error': isTooLong(field) }}
          >
            {value.length.toLocaleString()}
            {!!maxLength && ` / ${maxLength.toLocaleString()}`}
          </div>
        )
      }
    >
      {children}
    </Field>
  );
};
