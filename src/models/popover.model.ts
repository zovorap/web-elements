import type { Placement } from './placement.model';

/**
 * Where a popover shows, if there is room: the side of the element that opens it, and which edges line up. Without the
 * second part, it is in the middle of that side. `start` is the left side in left-to-right text.
 */
export type PopoverPlacement = Placement;

/**
 * How people can close a popover: with the close button, Escape or by going somewhere else on the page (`any`), with
 * only the first two (`button`), or only with the element that opens it (`none`).
 */
export type PopoverClosedBy = 'any' | 'button' | 'none';

/**
 * What closed a popover: the element that opens it, the close button, Escape, a click or the Tab key that went outside
 * it, a form with `method="dialog"`, or code.
 */
export type PopoverCloseReason =
  'trigger' | 'button' | 'escape' | 'outside' | 'submit' | 'code';

export type PopoverCloseDetail = { reason: PopoverCloseReason };

/** The ways to close a popover that an app can stop. */
export type PopoverBeforeCloseDetail = {
  reason: Extract<
    PopoverCloseReason,
    'trigger' | 'button' | 'escape' | 'outside'
  >;
};
