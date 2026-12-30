import { type FunctionalComponent, h } from '@stencil/core';
import type { FormErrorType, TextFieldElement } from '@models/form.model';
import { formService } from '@services/form.service';
import { FormErrors, hasErrors, setProblem } from '@utils/form-errors';

export const isOff = (field: TextFieldElement) =>
  field.isDisabled || field.isFieldsetDisabled;

const isTooLong = ({ value, maxLength }: TextFieldElement) =>
  !!maxLength && value.length > maxLength;

/** Whether a tag has text or other tags inside. */
export const hasContent = (element: HTMLElement) =>
  element.childElementCount > 0 || !!element.textContent?.trim();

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
  // Frameworks can pass on a missing variant.
  const variant = field.variant || formService.fieldVariant;

  return (
    <div class="field">
      <label
        part="label"
        htmlFor="control"
        class={{
          label: true,
          '--disabled': isOff(field),
          '--empty': !field.label && !field.hasLabelContent,
        }}
      >
        <slot onSlotchange={onLabelChange}>{field.label}</slot>

        {field.isRequired && (
          <span class="required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div
        part="box"
        class={{
          box: true,
          '--underlined': variant === 'underlined',
          '--disabled': isOff(field),
          '--readonly': field.isReadonly,
          '--error': hasErrors(field) || isTooLong(field),
        }}
      >
        {children}
      </div>

      <div class="footer">
        <FormErrors field={field}></FormErrors>

        {field.hasCounter && (
          <div
            id="counter"
            part="counter"
            class={{ counter: true, '--error': isTooLong(field) }}
          >
            {value.length.toLocaleString()}
            {!!maxLength && ` / ${maxLength.toLocaleString()}`}
          </div>
        )}
      </div>
    </div>
  );
};
