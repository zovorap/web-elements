import type { Placement } from './placement.model';

/**
 * Where a tooltip shows, if there is room: the side of its element, and which edges line up. Without the second part,
 * it is in the middle of that side. `start` is the left side in left-to-right text.
 */
export type TooltipPlacement = Placement;

/** What the `tooltip` of a form element takes, if a text alone is not enough. */
export type LabelTooltipOptions = {
  /**
   * What the tooltip says: a text, or simple HTML such as a link to the documentation. Tags, attributes and styles that
   * are not safe are left out, and classes of the page don't work in it.
   *
   * Escape anything that a user typed, at least each `&` and `<`. Without that, a part of the text can disappear, and it
   * could use your classes or link to a bad site.
   */
  content: string;
  /**
   * An icon as HTML, instead of the question mark, such as `<i class="my-icon"></i>` or `<zwe-icon name="info"></zwe-icon>`.
   * Classes of the page work in it. Tags, attributes and styles that are not safe are left out.
   */
  icon?: string;
};
