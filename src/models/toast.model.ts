import type { MessageType } from './message.model';

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

/** A button in a toast. */
export type ToastAction = {
  /** Text of the button. */
  label: string;
  /** Runs when a person clicks the button. */
  action: () => void;
  /** Keeps the toast on the screen after the click. By default, the click closes it. */
  shouldKeepOpen?: boolean;
};

/** What `toastService.show` and the `show` method of `zwe-toast` take. */
export type ToastOptions = {
  /** The main message. Shown as plain text, never as HTML. */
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
  /** Sets the icon and the color. `info` by default. */
  type?: MessageType;
  /** One button for each entry. */
  actions?: ToastAction[];
  /**
   * How long the toast stays, in milliseconds. With `0`, it stays until someone closes it.
   * By default 5000. Errors and messages with actions stay by default.
   */
  duration?: number;
  /** Where to show it. By default the `position` of the element, which is `top-right` if nobody sets it. */
  position?: ToastPosition;
};

/** What `toastService.configure` takes. */
export type ToastSettings = {
  /** Where to show messages that don't set their own position. `top-right` by default. */
  position?: ToastPosition;
  /** What screen readers call the area with the messages. `Notifications` by default. */
  label?: string;
  /** What screen readers call the close button. `Close` by default. */
  closeLabel?: string;
  /** One or more classes for the element with the messages, to style it in your CSS. */
  class?: string;
};

/** What closed a toast: the countdown, the close button or Escape, an action, or the `close` method. */
export type ToastCloseReason = 'timeout' | 'button' | 'action' | 'code';

export type ToastCloseDetail = { id: string; reason: ToastCloseReason };
