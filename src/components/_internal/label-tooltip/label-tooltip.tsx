import { type FunctionalComponent, h } from '@stencil/core';
import type { LabelledElement } from '@models/form.model';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { createHtml, textOf } from '@utils/html';

const ICON_SLOT = 'tooltip-icon';

/** What each icon was made of. */
const icons = new WeakMap<Element, LabelTooltipOptions>();

const optionsOf = ({ tooltip }: LabelledElement) =>
  typeof tooltip === 'string' ? { content: tooltip } : tooltip;

const ownIconOf = ({ el }: LabelledElement) =>
  el.querySelector(`:scope > [slot="${ICON_SLOT}"]`);

export const hasTooltip = (field: LabelledElement) =>
  !!optionsOf(field)?.content;

/**
 * Puts the page's own icon in the element itself and not in its shadow DOM, because that is where classes of the page
 * work. Every element with a tooltip calls this before it renders.
 */
export function updateTooltipIcon(field: LabelledElement) {
  const { content, icon } = optionsOf(field) ?? {};
  let element = ownIconOf(field);

  if (!content || !icon) {
    element?.remove();

    return;
  }

  // A copy of the element already has an icon, but it is not known here.
  if (!element || icons.get(element)?.icon !== icon) {
    element?.remove();
    element = createHtml(icon, ICON_SLOT);

    // Nothing is left of an icon that is not safe. Then the question mark shows.
    if (!element.hasChildNodes()) {
      return;
    }

    element.setAttribute('role', 'img');
    field.el.append(element);
  }

  // Some icons are a word that a font turns into a picture. Screen readers get the tooltip instead.
  if (icons.get(element)?.content !== content) {
    element.setAttribute('aria-label', textOf(createHtml(content, '')));
    icons.set(element, { content, icon });
  }
}

type LabelTooltipProps = { field: LabelledElement };

/**
 * An icon with the tooltip of a form element. It never belongs to the name of the element, so keep it out of what names
 * that. Not an element of its own, so that nobody can use it without a label.
 */
export const LabelTooltip: FunctionalComponent<LabelTooltipProps> = ({
  field,
}) =>
  hasTooltip(field) && (
    <zwe-tooltip
      class="help"
      hasIcon={true}
      content={optionsOf(field)?.content}
      // Otherwise a click would move the focus to the field, and phones would open their keyboard.
      onMouseDown={(event: MouseEvent) => event.preventDefault()}
    >
      {ownIconOf(field) && <slot name={ICON_SLOT}></slot>}
    </zwe-tooltip>
  );

/** Puts the tooltip next to the label, which is the only child. Without a tooltip, there is only the label. */
export const LabelLine: FunctionalComponent<LabelTooltipProps> = (
  { field },
  children,
) =>
  hasTooltip(field) ? (
    <div class="label-line">
      {children}

      <LabelTooltip field={field}></LabelTooltip>
    </div>
  ) : (
    children
  );
