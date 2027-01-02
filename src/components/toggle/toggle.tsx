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
import type { ToggleChangeDetail, ToggleVariant } from '@models/toggle.model';

/**
 * A switch that people turn on or off. It works like `zwe-checkbox`, also in a form, but looks different.
 * Use it for a single setting, usually one that takes effect right away.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part track - The track that the thumb moves in.
 * @part thumb - The round thumb.
 * @part label - The label next to the switch.
 * @part errors - The errors below it.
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

  /**
   * Explains the toggle on a question mark icon next to the label. Only use it for something that needs an explanation.
   * It is a text or simple HTML, or from code an object with that as `content` and your own `icon`.
   */
  @Prop() tooltip?: string | LabelTooltipOptions;

  /** Whether the label is before (`start`) or after (`end`) the switch. */
  @Prop({ reflect: true }) labelPosition: LabelPosition = 'end';

  /** With `small`, the switch is smaller, and the label keeps its size. That suits a part of a page, such as a card or a table. */
  @Prop() variant: ToggleVariant = 'default';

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

  /** Errors to show below the toggle, for example from a server: a text, or a list from code. */
  @Prop() errors?: string | FormError[];

  /** Your own texts for errors, by type, such as `required`. */
  @Prop() errorMessages?: FormErrorMessages;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** Whether people see what is wrong. That is after they left the toggle or tried to send the form. */
  @State() isErrorVisible = false;

  /** Fires after a person turns it on or off, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<ToggleChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private input?: HTMLInputElement;
  private wasChecked = false;

  componentWillLoad() {
    validationService.listen();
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
    this.isErrorVisible = false;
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
    const hasHelp = hasTooltip(this);

    return (
      <Host>
        <label
          class={{
            choice: true,
            '--disabled': isOff,
            '--error': hasErrors(this),
            '--small': this.variant === 'small',
            '--label-start': this.labelPosition === 'start',
            '--with-help': hasHelp,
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
              // Only the text, without the icon next to it.
              aria-labelledby={hasHelp && !this.label ? 'label' : undefined}
              disabled={isOff}
              required={this.isRequired}
              aria-invalid={hasErrors(this) ? 'true' : undefined}
              aria-describedby="errors"
              onChange={() => this.onChange()}
            />

            <span part="thumb" class="thumb"></span>
          </span>

          <span id={hasHelp ? 'label' : undefined} part="label" class="label">
            <slot>{this.label}</slot>
          </span>

          <LabelTooltip field={this}></LabelTooltip>
        </label>

        <FormErrors field={this}></FormErrors>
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
