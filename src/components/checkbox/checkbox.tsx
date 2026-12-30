import {
  AttachInternals,
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { ButtonShape } from '@models/button-group.model';
import { updateCheckedForm } from '@utils/form';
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

  /** @internal Set by the group. */
  @Prop() isGroupDisabled = false;

  /** @internal Set by the group when it shows its options as buttons. */
  @Prop() buttonShape?: ButtonShape;

  /** @internal Set by the group. */
  @Prop() isSmallButton = false;

  @State() isInGroup = false;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** Fires after a person checks or unchecks the box, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<CheckboxChangeDetail>;

  private input?: HTMLInputElement;
  private wasChecked = false;

  connectedCallback() {
    // Doesn't find the group of its own "select all", which is in the group's shadow DOM.
    this.isInGroup = !!this.el.closest(GROUP_TAG);
  }

  componentWillLoad() {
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
    updateCheckedForm(this.internals, this.input, {
      value: this.value,
      isChecked: this.isChecked,
      isRequired: this.isRequired,
      isOff: this.isOff(),
    });
  }

  render() {
    const isOff = this.isOff();

    return (
      <Host>
        <label
          class={{
            choice: true,
            '--disabled': isOff,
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
              disabled={isOff}
              required={this.isRequired}
              onChange={() => this.onChange()}
            />

            {this.isPartial() ? (
              <span part="mark" class="mark --partial"></span>
            ) : (
              <zwe-icon part="mark" class="mark" name="check"></zwe-icon>
            )}
          </span>

          <span part="label" class="label">
            <slot>{this.label}</slot>
          </span>
        </label>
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
