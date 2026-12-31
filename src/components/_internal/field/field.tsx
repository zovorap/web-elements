import { type FunctionalComponent, type VNode, h } from '@stencil/core';
import type { FieldElement } from '@models/form.model';
import { formService } from '@services/form.service';
import { FormErrors } from '@components/_internal/form-errors/form-errors';
import { LabelLine } from '@components/_internal/label-tooltip/label-tooltip';

export const isOff = (field: FieldElement) =>
  field.isDisabled || field.isFieldsetDisabled;

/** Whether a tag has text or other tags inside. What goes in another slot, such as an icon, doesn't count. */
export const hasContent = (element: HTMLElement) =>
  [...element.childNodes].some(node =>
    node instanceof Element
      ? !node.slot
      : node instanceof Text && !!node.data.trim(),
  );

type FieldProps = {
  field: FieldElement;
  /** Connects the label with the control: `htmlFor`, or an `id` if the control is not one of the browser's own. */
  labelAttributes: { htmlFor?: string; id?: string };
  /** The slot for a rich label, if it is not the default one. */
  labelSlot?: string;
  hasProblem: boolean;
  /** What is next to the errors. */
  footer?: VNode | false;
  onLabelChange: () => void;
  onBoxClick?: () => void;
};

/**
 * The label, the box and the errors of a field. The children go in the box.
 * Not an element of its own, so that nobody can use it without a field.
 */
export const Field: FunctionalComponent<FieldProps> = (
  {
    field,
    labelAttributes,
    labelSlot,
    hasProblem,
    footer,
    onLabelChange,
    onBoxClick,
  },
  children,
) => {
  // Frameworks can pass on a missing variant.
  const variant = field.variant || formService.fieldVariant;

  return (
    <div class="field">
      <LabelLine field={field}>
        <label
          part="label"
          {...labelAttributes}
          class={{
            label: true,
            '--disabled': isOff(field),
            '--empty': !field.label && !field.hasLabelContent,
          }}
        >
          <slot name={labelSlot} onSlotchange={onLabelChange}>
            {field.label}
          </slot>

          {field.isRequired && (
            <span class="required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      </LabelLine>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: only makes the control larger, which has the keys */}
      <div
        part="box"
        class={{
          box: true,
          '--underlined': variant === 'underlined',
          '--filled': variant === 'filled',
          '--disabled': isOff(field),
          '--readonly': !!field.isReadonly,
          '--error': hasProblem,
        }}
        onClick={onBoxClick}
      >
        {children}
      </div>

      <div class="footer">
        <FormErrors field={field}></FormErrors>

        {footer}
      </div>
    </div>
  );
};
