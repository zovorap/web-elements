import type {
  ButtonShape,
  ChoiceLayout,
  ChoiceVariant,
} from '@models/button-group.model';

/** Also handles a missing variant, which frameworks can pass on. */
export const areButtons = (variant?: ChoiceVariant) =>
  !!variant && variant !== 'default';

export const areSmallButtons = (variant?: ChoiceVariant) =>
  variant === 'small-buttons' || variant === 'small-merged-buttons';

const areMergedButtons = ({ variant }: ChoiceLayout) =>
  variant === 'merged-buttons' || variant === 'small-merged-buttons';

/** What the page asks for. Buttons are next to each other unless it says something else. */
const wantedOrientation = ({ variant, orientation }: ChoiceLayout) =>
  orientation ?? (areButtons(variant) ? 'row' : 'column');

/** What the options get. Merged buttons don't wrap, so they stack when there is no room for a row. */
const actualOrientation = (layout: ChoiceLayout) =>
  areMergedButtons(layout) && layout.missingWidth
    ? 'column'
    : wantedOrientation(layout);

export function buttonShape(
  layout: ChoiceLayout,
  index: number,
  count: number,
): ButtonShape | undefined {
  if (!areButtons(layout.variant)) {
    return undefined;
  }

  if (!areMergedButtons(layout) || count < 2) {
    return 'single';
  }

  const orientation = actualOrientation(layout);

  if (index === 0) {
    return `${orientation}-first`;
  }

  return index === count - 1 ? `${orientation}-last` : `${orientation}-middle`;
}

/** The classes of the box around the options. */
export const optionsClass = (layout: ChoiceLayout) => ({
  options: true,
  [`--${actualOrientation(layout)}`]: true,
  '--buttons': areButtons(layout.variant),
  '--merged': areMergedButtons(layout),
});

/**
 * Stacked buttons still ask for the width of the row. Without that, a group that is only as wide as its content
 * would stay narrow, and never go back to a row.
 */
export const optionsStyle = (layout: ChoiceLayout) => ({
  'inline-size':
    areMergedButtons(layout) && layout.missingWidth
      ? `${layout.missingWidth}px`
      : '',
});

/** The width that a row of merged buttons needs, if the group has less. */
export function measureMissingWidth(
  layout: ChoiceLayout,
  options: HTMLElement,
): number | undefined {
  // Not clientWidth, which is rounded: a group as wide as its content would seem too narrow for itself.
  const available = options.parentElement?.getBoundingClientRect().width;

  if (
    !available ||
    !areMergedButtons(layout) ||
    wantedOrientation(layout) === 'column'
  ) {
    return undefined;
  }

  // Lays the options out in a row for a moment. The browser doesn't paint in between.
  const { cssText } = options.style;
  options.style.cssText =
    'flex-flow: row nowrap; inline-size: max-content; max-inline-size: none';
  const needed = options.getBoundingClientRect().width;
  options.style.cssText = cssText;

  // Half a pixel is not worth stacking for.
  return needed > available + 0.5 ? Math.ceil(needed) : undefined;
}
