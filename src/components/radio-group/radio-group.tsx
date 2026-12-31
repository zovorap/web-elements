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
import {
  areSmallButtons,
  buttonShape,
  measureMissingWidth,
  optionsClass,
  optionsStyle,
} from '@utils/button-group';
import type { ChoiceVariant } from '@models/button-group.model';
import { isChecked, optionsOf, getValue } from '@utils/form';
import { FormErrors } from '@components/_internal/form-errors/form-errors';
import {
  LabelLine,
  updateTooltipIcon,
} from '@components/_internal/label-tooltip/label-tooltip';
import { hasErrors, onInvalid, onLeave, setProblem } from '@utils/form-errors';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { validationService } from '@services/validation.service';
import type {
  FormError,
  FormErrorMessages,
  FormErrorType,
  Orientation,
} from '@models/form.model';
import type { RadioGroupChangeDetail } from '@models/radio-group.model';

const OPTION_TAG = 'zwe-radio-button';

/** How far each arrow key moves. */
const STEPS: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

/**
 * A question with several options, of which people choose one.
 * It takes part in a surrounding form like the browser's own radio buttons.
 *
 * @slot - Two or more `zwe-radio-button` elements. They can be inside other tags, such as a grid.
 * @part label - The label above the options.
 * @part options - The box around the options.
 * @part errors - The errors below the options.
 */
@Component({
  tag: 'zwe-radio-group',
  styleUrl: 'radio-group.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweRadioGroup {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label above the options. Screen readers announce it with them, so always set it. */
  @Prop() label = '';

  /**
   * Explains the group on a question mark icon next to the label. Only use it for something that needs an explanation.
   * It is a text or simple HTML, or from code an object with that as `content` and your own `icon`.
   */
  @Prop() tooltip?: string | LabelTooltipOptions;

  /** Name of the field in the form. */
  @Prop({ reflect: true }) name?: string;

  /** The value of the chosen option. Starts with the option that has `is-checked`. */
  @Prop({ mutable: true }) value?: string;

  /** Shows the options as buttons. Merged ones have no gap, and go below each other when a row doesn't fit. */
  @Prop({ reflect: true }) variant: ChoiceVariant = 'default';

  /** Puts the options below each other or next to each other. By default, only buttons are next to each other. */
  @Prop() orientation?: Orientation;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Whether the form can only be sent when an option is chosen. */
  @Prop({ reflect: true }) isRequired = false;

  /** Errors to show below the group, for example from a server: a text, or a list from code. */
  @Prop() errors?: string | FormError[];

  /** Your own texts for errors, by type, such as `required`. */
  @Prop() errorMessages?: FormErrorMessages;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** Whether people see what is wrong. That is after they left the group or tried to send the form. */
  @State() isErrorVisible = false;

  /** The width that a row of merged buttons needs, if there is less. The buttons are stacked then. */
  @State() missingWidth?: number;

  /** Fires after a person chooses another option, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<RadioGroupChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private optionsBox?: HTMLElement;
  private observer?: MutationObserver;
  private startValue?: string;

  connectedCallback() {
    this.observer = new MutationObserver(changes => this.onMutation(changes));

    this.observer.observe(this.el, {
      attributeFilter: ['is-checked', 'is-disabled', 'value'],
      childList: true,
      subtree: true,
    });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  componentWillLoad() {
    validationService.listen();

    if (this.value === undefined) {
      this.adoptChecked();
    }

    this.startValue = this.value;
    this.update();
  }

  componentDidLoad() {
    const { optionsBox } = this;

    if (!optionsBox?.parentElement) {
      return;
    }

    // Looks at the space that the group has, and at the buttons, whose labels can change.
    const resizeObserver = new ResizeObserver(() => {
      this.missingWidth = measureMissingWidth(this, optionsBox);
    });

    resizeObserver.observe(optionsBox.parentElement);
    resizeObserver.observe(optionsBox);
  }

  formDisabledCallback(isDisabled: boolean) {
    this.isFieldsetDisabled = isDisabled;
  }

  formResetCallback() {
    this.value = this.startValue;
    this.isErrorVisible = false;
  }

  formStateRestoreCallback(state: string) {
    this.value = state;
  }

  /** Passes the state on to the options and to the form. */
  @Watch('value')
  @Watch('isDisabled')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  @Watch('variant')
  @Watch('orientation')
  @Watch('missingWidth')
  update() {
    const isOff = this.isOff();
    const options = this.options();
    const chosen = options.find(option => this.isChosen(option));
    const tabStop = this.tabStop();

    for (const [index, option] of options.entries()) {
      option.isChecked = option === chosen;
      option.isGroupDisabled = isOff;
      option.isSmallButton = areSmallButtons(this.variant);
      option.buttonShape = buttonShape(this, index, options.length);
      option.isTabStop = option === tabStop;
    }

    this.internals.setFormValue(
      chosen && !isOff && !chosen.isDisabled ? (this.value ?? null) : null,
      this.value ?? null,
    );

    setProblem(
      this,
      this.isRequired && !chosen && !isOff ? 'required' : undefined,
      tabStop,
    );
  }

  @Listen('click')
  onClick(event: MouseEvent) {
    this.choose(this.optionAt(event));
  }

  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    const option = this.optionAt(event);

    if (
      !option ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
      this.choose(option);

      return;
    }

    const step = STEPS[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();
    const options = this.enabledOptions();
    const index = options.indexOf(option) + step;
    const next = options[(index + options.length) % options.length];
    this.choose(next);
    next?.focus();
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

    return (
      <Host>
        {/* Focusable from code, so that people get here when a required choice is missing. */}
        <div
          class="group"
          role="radiogroup"
          tabindex={-1}
          aria-labelledby={this.label ? 'label' : undefined}
          aria-required={this.isRequired ? 'true' : undefined}
          aria-disabled={isOff ? 'true' : undefined}
          aria-invalid={hasErrors(this) ? 'true' : undefined}
          aria-describedby="errors"
          onFocus={() => this.tabStop()?.focus()}
        >
          <LabelLine field={this}>
            {this.label && (
              <span
                id="label"
                part="label"
                class={{ label: true, '--disabled': isOff }}
              >
                {this.label}
              </span>
            )}
          </LabelLine>

          <div
            ref={box => (this.optionsBox = box)}
            part="options"
            class={optionsClass(this)}
            style={optionsStyle(this)}
          >
            <slot></slot>
          </div>

          <FormErrors field={this}></FormErrors>
        </div>
      </Host>
    );
  }

  private isOff() {
    return this.isDisabled || this.isFieldsetDisabled;
  }

  private options() {
    return optionsOf<HTMLZweRadioButtonElement>(this.el, OPTION_TAG);
  }

  private enabledOptions() {
    return this.isOff()
      ? []
      : this.options().filter(option => !option.isDisabled);
  }

  private optionAt({ target }: Event) {
    const option = (target as Element).closest(OPTION_TAG);

    return this.enabledOptions().find(enabled => enabled === option);
  }

  private isChosen(option: HTMLZweRadioButtonElement) {
    return this.value !== undefined && getValue(option) === this.value;
  }

  /** The one option that the Tab key stops at: the chosen one, or else the first. */
  private tabStop() {
    const options = this.enabledOptions();

    return options.find(option => this.isChosen(option)) ?? options[0];
  }

  /** Takes over an option that was checked in the markup or from code. */
  private adoptChecked() {
    const checked = this.options().find(
      option => isChecked(option) && !this.isChosen(option),
    );

    if (checked) {
      this.value = getValue(checked);
    }
  }

  private choose(option?: HTMLZweRadioButtonElement) {
    if (!option || this.isChosen(option)) {
      return;
    }

    this.value = option.value;
    this.zweChange.emit({ value: option.value });
  }

  private onMutation(changes: MutationRecord[]) {
    const wasUnchecked = this.options().some(
      option =>
        this.isChosen(option) &&
        !isChecked(option) &&
        changes.some(
          ({ target, attributeName }) =>
            target === option && attributeName === 'is-checked',
        ),
    );

    if (wasUnchecked) {
      this.value = undefined;
    }

    this.adoptChecked();
    this.update();
  }
}
