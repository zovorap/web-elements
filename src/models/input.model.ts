/** What people type in a `zwe-input`. All but `number` only change the keyboard of phones and what the browser checks. */
export type InputType =
  'text' | 'email' | 'number' | 'password' | 'search' | 'tel' | 'url';

/** Where the icon of an input is, in reading direction. */
export type InputIconPosition = 'start' | 'end';

/** What the zweInput, zweChange and zweComplete events of an input carry. */
export type InputChangeDetail = { value: string };
