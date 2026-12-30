import { type FunctionalComponent, h } from '@stencil/core';
import { VALIDITY_FLAGS } from '@constants/form.const';
import type { FormErrorType, FormField } from '@models/form.model';
import { formService } from '@services/form.service';
import { validationService } from '@services/validation.service';

/** The text for what an element found, with the limits of that element. */
function problemText(field: FormField, problem: FormErrorType) {
  const text =
    field.errorMessages?.[problem] ?? formService.errorMessages[problem] ?? '';

  return text.replace(/\{(min|max|maxLength)\}/g, (_, name) =>
    String(field[name as 'min' | 'max' | 'maxLength'] ?? ''),
  );
}

/** What to show below an element: the errors from the page, and then what the element found itself. */
function errorTexts(field: FormField): string[] {
  const { errors, errorMessages, problem, isErrorVisible } = field;

  const fromPage =
    typeof errors === 'string'
      ? [errors]
      : (errors ?? []).map(
          ({ type, message }) =>
            errorMessages?.[type] ??
            message ??
            formService.errorMessages[type] ??
            type,
        );

  return [
    ...fromPage,
    problem && isErrorVisible ? problemText(field, problem) : '',
  ].filter(Boolean);
}

export const hasErrors = (field: FormField) => errorTexts(field).length > 0;

/** Tells the form whether something is wrong. People don't see it before they leave the field or send the form. */
export function setProblem(
  field: FormField,
  problem: FormErrorType | undefined,
  anchor?: HTMLElement,
) {
  field.problem = problem;

  if (problem) {
    field.internals.setValidity(
      { [VALIDITY_FLAGS[problem]]: true },
      // The browser refuses an empty text.
      problemText(field, problem) || problem,
      anchor,
    );
  } else {
    field.internals.setValidity({});
    field.isErrorVisible = false;
  }
}

/** Shows the error below the element instead of in the browser's popup, when people try to send the form. */
export function onInvalid(field: FormField, event: Event) {
  // Code can also ask whether a form is valid, for example while people are typing. That has to stay invisible.
  if (event.target !== field.el || !validationService.isSubmitting) {
    return;
  }

  event.preventDefault();
  field.isErrorVisible = true;
  validationService.focusFirstInvalid(field.internals.form);
}

/** Whether the focus goes to something outside the element, and not only to another window. */
export function isLeaving({ el }: FormField, { relatedTarget }: FocusEvent) {
  const { activeElement } = el.getRootNode() as Document | ShadowRoot;

  return !(
    el.contains(relatedTarget as Node | null) || el.contains(activeElement)
  );
}

/** Shows what is wrong when people leave the element. */
export function onLeave(field: FormField, event: FocusEvent) {
  if (!isLeaving(field, event)) {
    return;
  }

  // An error that appears during a click would move the button away from under the pointer.
  validationService.afterPress(() => {
    if (field.problem) {
      field.isErrorVisible = true;
    }
  });
}

/** The errors below a form element. */
export const FormErrors: FunctionalComponent<{ field: FormField }> = ({
  field,
}) => (
  // Always there, because screen readers only announce changes in something that they already know.
  <div id="errors" part="errors" class="errors" aria-live="polite">
    {errorTexts(field).map(text => (
      <div>{text}</div>
    ))}
  </div>
);
