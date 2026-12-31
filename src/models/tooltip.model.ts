/**
 * Where a tooltip shows, if there is room: the side of its element, and which edges line up. Without the second part,
 * it is in the middle of that side. `start` is the left side in left-to-right text.
 */
export type TooltipPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'start'
  | 'start-top'
  | 'start-bottom'
  | 'end'
  | 'end-top'
  | 'end-bottom';
