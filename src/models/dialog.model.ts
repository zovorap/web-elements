/**
 * How people can close a dialog: with the close button, Escape or a click outside it (`any`), with only the first two
 * (`button`), or not at all (`none`).
 */
export type DialogClosedBy = 'any' | 'button' | 'none';

/**
 * What closed a dialog: the close button, Escape or the back button of a phone, a click outside it, a form with
 * `method="dialog"`, or code.
 */
export type DialogCloseReason =
  'button' | 'escape' | 'outside' | 'submit' | 'code';

export type DialogCloseDetail = { reason: DialogCloseReason };

/** The ways to close a dialog that an app can stop. */
export type DialogBeforeCloseDetail = {
  reason: Extract<DialogCloseReason, 'button' | 'escape' | 'outside'>;
};

/** The looks of `zwe-button`. */
export type DialogActionVariant =
  'primary' | 'secondary' | 'tertiary' | 'text' | 'danger';

/** A button of `dialogService.show`. */
export type DialogAction = {
  /** Text of the button. */
  label: string;
  /** What `show` returns when a person chooses this button. */
  value: string;
  /** How the button looks. `secondary` by default. A `primary` button has the focus at the start, so Enter chooses it. */
  variant?: DialogActionVariant;
};

/** A button that a dialog shows without a tag for it. Only for `dialogService`. */
export type DialogButton = {
  label: string;
  variant: DialogActionVariant;
  onClick: () => void;
};

/** What a dialog of `dialogService` says. */
export type DialogContent = {
  /** The heading. Shown as plain text, never as HTML. */
  title: string;
  /** More details below the title. Shown as plain text, never as HTML. */
  text?: string;
  /**
   * The same as `text`, but with simple HTML, such as links, lists and headings. Shown instead of `text`.
   * Classes of the page work in it. Tags, attributes and styles that are not safe are left out.
   *
   * Use `text` for anything that a user typed: in `html`, it could still use your classes and link to a bad site.
   */
  html?: string;
};

/** What `dialogService.show` takes. */
export type DialogOptions = DialogContent & {
  /** One button for each entry. By default one that only closes the dialog, with the `confirmLabel` of `configure`. */
  actions?: DialogAction[];
};

/** What `dialogService.confirm` takes. */
export type DialogConfirmOptions = DialogContent & {
  /** Text of the button that says yes. Best is what it does, such as "Delete". */
  confirmLabel?: string;
  /** Text of the button that says no. */
  cancelLabel?: string;
  /** How the button that says yes looks. `danger` is for what can't be undone. Then Enter doesn't choose it at the start. */
  variant?: 'primary' | 'danger';
};

/** What `dialogService.configure` takes. */
export type DialogSettings = {
  /** Text of the button that says yes, and of the only button of a dialog without `actions`. `OK` by default. */
  confirmLabel?: string;
  /** Text of the button that says no. `Cancel` by default. */
  cancelLabel?: string;
  /** What screen readers call the close button. `Close` by default. */
  closeLabel?: string;
  /** One or more classes for the dialogs, to style them in your CSS. */
  class?: string;
};
