import type { FormErrorType } from '@models/form.model';

/** The default texts for what the elements check. `{min}` and the like become the value of that property. */
export const ERROR_MESSAGES: Record<FormErrorType, string> = {
  required: 'This field is required.',
  email: 'Enter an email address, such as name@example.com.',
  url: 'Enter a full address, such as https://example.com.',
  min: 'Enter {min} or more.',
  max: 'Enter {max} or less.',
  maxLength: 'Use at most {maxLength} characters.',
  date: 'Enter an existing date, as {format}.',
  minDate: 'Choose {min} or later.',
  maxDate: 'Choose {max} or earlier.',
  disabledDate: 'This date is not available.',
};

/** What the browser calls them. */
export const VALIDITY_FLAGS: Record<FormErrorType, keyof ValidityStateFlags> = {
  required: 'valueMissing',
  email: 'typeMismatch',
  url: 'typeMismatch',
  min: 'rangeUnderflow',
  max: 'rangeOverflow',
  maxLength: 'tooLong',
  date: 'badInput',
  minDate: 'rangeUnderflow',
  maxDate: 'rangeOverflow',
  disabledDate: 'customError',
};
