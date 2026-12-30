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
import { updateCheckedForm } from '@utils/form';
import type {
  ToggleChangeDetail,
  ToggleLabelPosition,
} from '@models/toggle.model';

/**
 * A switch that people turn on or off. It works like `zwe-checkbox`, also in a form, but looks different.
 * Use it for a single setting, usually one that takes effect right away.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part track - The track that the thumb moves in.
 * @part thumb - The round thumb.
 * @part label - The label next to the switch.
 */
@Component({
  tag: 'zwe-toggle',
  styleUrl: 'toggle.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweToggle {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label text. */
  @Prop() label = '';

  /** Whether the label is before (`start`) or after (`end`) the switch. */
  @Prop({ reflect: true }) labelPosition: ToggleLabelPosition = 'end';

  /** Name of the field in the form. */
  @Prop({ reflect: true }) name?: string;

  /** What the form sends for the name while the toggle is on. */
  @Prop() value = 'on';

  /** Whether the toggle is on. */
  @Prop({ reflect: true, mutable: true }) isChecked = false;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Whether the form can only be sent when the toggle is on. */
  @Prop({ reflect: true }) isRequired = false;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** Fires after a person turns it on or off, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<ToggleChangeDetail>;

  private input?: HTMLInputElement;
  private wasChecked = false;

  componentWillLoad() {
    this.wasChecked = this.isChecked;
  }

  componentDidLoad() {
    this.updateForm();
  }

  componentDidRender() {
    if (this.input) {
      // Code can undo a click before the next render, and then the switch itself has to be told.
      this.input.checked = this.isChecked;
    }
  }

  formDisabledCallback(isDisabled: boolean) {
    this.isFieldsetDisabled = isDisabled;
  }

  formResetCallback() {
    this.isChecked = this.wasChecked;
  }

  formStateRestoreCallback(state: string) {
    this.isChecked = state === 'checked';
  }

  @Watch('value')
  @Watch('isChecked')
  @Watch('isDisabled')
  @Watch('isRequired')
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
            '--label-start': this.labelPosition === 'start',
          }}
        >
          <span class="control">
            <input
              ref={input => (this.input = input)}
              part="track"
              class="track"
              type="checkbox"
              // Screen readers say "on" and "off" instead of "checked" and "not checked".
              // biome-ignore lint/a11y/useAriaPropsForRole: a real checkbox tells its own state, and HTML forbids aria-checked on it
              role="switch"
              // Keeps the name when a page hides the label with ::part(label).
              aria-label={this.label || undefined}
              disabled={isOff}
              required={this.isRequired}
              onChange={() => this.onChange()}
            />

            <span part="thumb" class="thumb"></span>
          </span>

          <span part="label" class="label">
            <slot>{this.label}</slot>
          </span>
        </label>
      </Host>
    );
  }

  private isOff() {
    return this.isDisabled || this.isFieldsetDisabled;
  }

  private onChange() {
    this.isChecked = !!this.input?.checked;
    this.zweChange.emit({ isChecked: this.isChecked });
  }
}
