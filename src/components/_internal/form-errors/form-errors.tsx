import { type FunctionalComponent, h } from '@stencil/core';
import type { FormField } from '@models/form.model';
import { errorTexts } from '@utils/form-errors';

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
