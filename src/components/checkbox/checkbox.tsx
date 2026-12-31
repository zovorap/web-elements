import {
  AttachInternals,
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { ButtonShape } from '@models/button-group.model';
import type {
  FormError,
  FormErrorMessages,
  FormErrorType,
  LabelPosition,
} from '@models/form.model';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { validationService } from '@services/validation.service';
import { updateCheckedForm } from '@utils/form';
import { FormErrors } from '@components/_internal/form-errors/form-errors';
import {
  LabelTooltip,
  hasTooltip,
  updateTooltipIcon,
} from '@components/_internal/label-tooltip/label-tooltip';
import { hasErrors, onInvalid, onLeave } from '@utils/form-errors';
import type { CheckboxChangeDetail } from '@models/checkbox.model';

const GROUP_TAG = 'zwe-checkbox-group';

/**
 * A box that people check or uncheck. Use it on its own, or inside `zwe-checkbox-group`.
 * It takes part in a surrounding form like the browser's own checkbox.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part box - The box, or the whole surface of a button.
 * @part mark - The check mark in the box, or the square of `is-indeterminate`.
 * @part label - The label next to the box.
 * @part errors - The errors below it.
 */
@Component({
  tag: 'zwe-checkbox',
  styleUrl: 'checkbox.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweCheckbox {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label text. */
  @Prop() label = '';

  /**
   * Explains the checkbox on a question mark icon next to the label. Only use it for something that needs an explanation.
   * It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. It has no
   * effect on the buttons of a group.
   */
  @Prop() tooltip?: string | LabelTooltipOptions;

  /**
   * Whether the label is before (`start`) or after (`end`) the box.
   * Has no effect inside `zwe-checkbox-group`, where all labels are after their boxes.
   */
  @Prop() labelPosition: LabelPosition = 'end';

  /** Name of the field in the form. Leave it out when the group around it has one. */
  @Prop({ reflect: true }) name?: string;

  /** What the form sends for the name while the box is checked. In a group, every checkbox needs its own. */
  @Prop() value = 'on';

  /** Whether the box is checked. */
  @Prop({ reflect: true, mutable: true }) isChecked = false;

  /**
   * Shows a small square instead of a check mark, for a box that stands for several others. A click ends it.
   * Has no effect inside `zwe-checkbox-group`.
   */
  @Prop({ reflect: true, mutable: true }) isIndeterminate = false;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Whether the form can only be sent when the box is checked. */
  @Prop({ reflect: true }) isRequired = false;

  /** Errors to show below the checkbox, for example from a server: a text, or a list from code. */
  @Prop() errors?: string | FormError[];

  /** Your own texts for errors, by type, such as `required`. */
  @Prop() errorMessages?: FormErrorMessages;

  /** @internal Set by the group. */
  @Prop() isGroupDisabled = false;

  /** @internal Set by the group when it shows its options as buttons. */
  @Prop() buttonShape?: ButtonShape;

  /** @internal Set by the group. */
  @Prop() isSmallButton = false;

  @State() isInGroup = false;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** Whether people see what is wrong. That is after they left the checkbox or tried to send the form. */
  @State() isErrorVisible = false;

  /** Fires after a person checks or unchecks the box, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<CheckboxChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private input?: HTMLInputElement;
  private wasChecked = false;

  connectedCallback() {
    // Doesn't find the group of its own "select all", which is in the group's shadow DOM.
    this.isInGroup = !!this.el.closest(GROUP_TAG);
  }

  componentWillLoad() {
    validationService.listen();
    this.wasChecked = this.isChecked;
  }

  componentDidLoad() {
    this.updateForm();
  }

  componentDidRender() {
    if (this.input) {
      // Code can undo a click before the next render, and then the box itself has to be told.
      this.input.checked = this.isChecked;
      this.input.indeterminate = this.isPartial();
    }
  }

  formDisabledCallback(isDisabled: boolean) {
    this.isFieldsetDisabled = isDisabled;
  }

  formResetCallback() {
    this.isChecked = this.wasChecked;
    this.isErrorVisible = false;
    this.isIndeterminate = false;
  }

  formStateRestoreCallback(state: string) {
    this.isChecked = state === 'checked';
  }

  @Watch('value')
  @Watch('isChecked')
  @Watch('isDisabled')
  @Watch('isRequired')
  @Watch('isGroupDisabled')
  @Watch('isFieldsetDisabled')
  updateForm() {
    updateCheckedForm(this, this.input, {
      value: this.value,
      isChecked: this.isChecked,
      isRequired: this.isRequired,
      isOff: this.isOff(),
    });
  }

  @Listen('invalid')
  onInvalid(event: Event) {
    onInvalid(this, event);
  }

  @Listen('focusout')
  onLeave(event: FocusEvent) {
    onLeave(this, event);
  }

  componentWillRender() {
    updateTooltipIcon(this);
  }

  render() {
    const isOff = this.isOff();
    // A tooltip in a button would be hard to find and to tap.
    const hasHelp = !this.buttonShape && hasTooltip(this);

    return (
      <Host>
        <label
          class={{
            choice: true,
            '--disabled': isOff,
            '--error': !this.isInGroup && hasErrors(this),
            '--label-start': !this.isInGroup && this.labelPosition === 'start',
            '--with-help': hasHelp,
            '--button': !!this.buttonShape,
            [`--${this.buttonShape}`]: !!this.buttonShape,
            '--small': !!this.buttonShape && this.isSmallButton,
            '--checked':
              !!this.buttonShape && this.isChecked && !this.isPartial(),
          }}
        >
          <span class="control">
            <input
              ref={input => (this.input = input)}
              part="box"
              class="box"
              type="checkbox"
              // Keeps the name when a page hides the label with ::part(label).
              aria-label={this.label || undefined}
              // Only the text, without the icon next to it.
              aria-labelledby={hasHelp && !this.label ? 'label' : undefined}
              disabled={isOff}
              required={this.isRequired}
              aria-invalid={
                !this.isInGroup && hasErrors(this) ? 'true' : undefined
              }
              aria-describedby={this.isInGroup ? undefined : 'errors'}
              onChange={() => this.onChange()}
            />

            {this.isPartial() ? (
              <span part="mark" class="mark --partial"></span>
            ) : (
              <zwe-icon part="mark" class="mark" name="check"></zwe-icon>
            )}
          </span>

          <span id={hasHelp ? 'label' : undefined} part="label" class="label">
            <slot>{this.label}</slot>
          </span>

          {hasHelp && <LabelTooltip field={this}></LabelTooltip>}
        </label>

        {/* The group shows one error for all its options. */}
        {!this.isInGroup && <FormErrors field={this}></FormErrors>}
      </Host>
    );
  }

  private isOff() {
    return this.isDisabled || this.isGroupDisabled || this.isFieldsetDisabled;
  }

  private isPartial() {
    return this.isIndeterminate && !this.isInGroup;
  }

  private onChange() {
    this.isIndeterminate = false;
    this.isChecked = !!this.input?.checked;
    this.zweChange.emit({ isChecked: this.isChecked });
  }
}
