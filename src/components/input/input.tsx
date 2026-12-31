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
  forceUpdate,
  h,
} from '@stencil/core';
import type { FieldVariant } from '@models/field.model';
import type {
  FormError,
  FormErrorMessages,
  FormErrorType,
} from '@models/form.model';
import type { IconName } from '@models/icon.model';
import type {
  InputChangeDetail,
  InputIconPosition,
  InputType,
} from '@models/input.model';
import { formService } from '@services/form.service';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { updateTooltipIcon } from '@components/_internal/label-tooltip/label-tooltip';
import { validationService } from '@services/validation.service';
import { hasContent, isOff } from '@components/_internal/field/field';
import { onInvalid, onLeave } from '@utils/form-errors';
import {
  TextField,
  controlAttributes,
  updateTextForm,
} from '@components/_internal/text-field/text-field';
import type { Mask, MaskCharacters } from './mask.model';
import { maskService } from './mask.service';
import type { StepDirection } from './number.model';
import { numberService } from './number.service';

/** How long people hold an arrow button before it goes on by itself, and the time between two steps after that. */
const HOLD_DELAY = 500;
const HOLD_INTERVAL = 75;

/**
 * A field for one line of text, a number, or a text with a fixed pattern such as a date.
 * It takes part in a surrounding form like the browser's own fields.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part label - The label above the field.
 * @part box - The box around the text, the icon and the clear button.
 * @part control - The browser's own input inside the box.
 * @part icon - The icon.
 * @part currency - The currency symbol.
 * @part clear - The button that empties the field.
 * @part decrease - The button with the arrow down.
 * @part increase - The button with the arrow up.
 * @part errors - The errors below the field.
 * @part counter - The number of characters.
 */
@Component({
  tag: 'zwe-input',
  styleUrl: 'input.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweInput {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label text. */
  @Prop() label = '';

  /**
   * Explains the field on a question mark icon next to the label. Only use it for something that needs an explanation.
   * It is a text or simple HTML, or from code an object with that as `content` and your own `icon`.
   */
  @Prop() tooltip?: string | LabelTooltipOptions;

  /**
   * What people type. `number` only takes numbers. The others are the browser's own types: they change the
   * keyboard of phones, and the browser checks an `email` and a `url`.
   */
  @Prop({ reflect: true }) type: InputType = 'text';

  /** Name of the field in the form. */
  @Prop({ reflect: true }) name?: string;

  /** The text in the field. A number has a dot before its decimals, and a masked text includes its fixed characters. */
  @Prop({ mutable: true }) value = '';

  /** An example or a hint, shown while the field is empty. */
  @Prop() placeholder = '';

  /**
   * The pattern of the text, such as `99/99/9999`. `9` is a digit, `a` a letter, `*` either of them, and everything
   * after `?` is optional. Put a backslash before one of these to show the character itself.
   * An incomplete text is removed when people leave the field.
   */
  @Prop() mask?: string;

  /** What to show where nothing is typed yet: one character, or one for each position, such as `dd/mm/yyyy`. */
  @Prop() maskPlaceholder = '_';

  /** Which letters fit `a` and `*` in the mask, as a regular expression for one character. */
  @Prop() maskLetters = '[A-Za-z]';

  /** The lowest number. A lower one changes to it when people leave the field. */
  @Prop() min?: number;

  /** The highest number. A higher one changes to it when people leave the field. */
  @Prop() max?: number;

  /**
   * How much the arrow keys and the arrow buttons change a number, 1 by default. The steps start at `min`, or else at 0.
   * People can still type a number between two steps.
   */
  @Prop() step?: number;

  /** What screen readers announce for the button with the arrow down. */
  @Prop() decreaseLabel = 'Decrease';

  /** What screen readers announce for the button with the arrow up. */
  @Prop() increaseLabel = 'Increase';

  /**
   * How many decimals a number gets when people leave the field or use the arrows: with 2, 5 becomes 5.00. By default 2,
   * or what the currency has, or more if the `step` has more. With `max-fraction-digits`, a number can have more
   * decimals than this, and the default is 0.
   */
  @Prop() fractionDigits?: number;

  /**
   * The most decimals that a number can have, without adding zeros: with 2, 5 stays 5, and 5.555 becomes 5.56.
   * To always show some decimals, also set `fraction-digits` to a lower number: with 2 there and 4 here,
   * 5 becomes 5.00, and 5.125 stays the same.
   */
  @Prop() maxFractionDigits?: number;

  /** Shows the symbol of a currency before a number. A code of three letters, such as `EUR`. */
  @Prop() currency?: string;

  /**
   * The look of the field: a border on all sides, only a line below it, or a light background without a border.
   * By default `outlined`, or what the app chose with `formService`.
   */
  @Prop({ reflect: true }) variant?: FieldVariant;

  /** How many characters fit. People can type more, but then the form can't be sent. */
  @Prop() maxLength?: number;

  /** Shows how many characters there are, and how many fit. */
  @Prop() hasCounter = false;

  /** Shows a button that empties the field while there is something in it. */
  @Prop() hasClearButton = false;

  /** What screen readers announce for the clear button. */
  @Prop() clearLabel = 'Clear';

  /** Icon inside the field. */
  @Prop() icon?: IconName;

  /** Whether the icon is before (`start`) or after (`end`) the text. */
  @Prop() iconPosition: InputIconPosition = 'start';

  /** What the browser may fill in, such as `email` or `off`. The same as on the browser's own input. */
  @Prop() autocomplete?: string;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Stops people from changing it, but they can still select the text, and the form sends it. */
  @Prop({ reflect: true }) isReadonly = false;

  /** Whether the form can only be sent when there is something in the field. */
  @Prop({ reflect: true }) isRequired = false;

  /** Errors to show below the field, for example from a server: a text, or a list from code. */
  @Prop() errors?: string | FormError[];

  /** Your own texts for errors, by type, such as `required`. */
  @Prop() errorMessages?: FormErrorMessages;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  @State() hasLabelContent = false;

  /** Whether people see what is wrong. That is after they left the field or tried to send the form. */
  @State() isErrorVisible = false;

  /** What the field shows. While people are typing, it can differ from the value, such as `12.` or `12/__`. */
  @State() text = '';

  /** Fires after every change that a person makes, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweInput!: EventEmitter<InputChangeDetail>;

  /** Fires when a person has changed the text and then leaves the field, presses Enter or clears it. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<InputChangeDetail>;

  /** Fires when a person has typed everything that the mask requires. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweComplete!: EventEmitter<InputChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private input?: HTMLInputElement;
  private startValue = '';
  /** The value that `text` belongs to. If `value` is another one, code has changed it. */
  private shownValue = '';
  /** The value of the last `zweChange`, or a later one from code. */
  private committedValue = '';
  private parsedMask?: Mask;
  private characters: MaskCharacters = [];
  private holdTimer?: number;
  /** Whether the button that people hold has already changed the number, so that the click after it doesn't. */
  private hasRepeated = false;
  private readonly onSettingsChange = () => forceUpdate(this);

  connectedCallback() {
    formService.listen(this.onSettingsChange);
    // The settings can have changed while it was not on the page.
    this.onSettingsChange();
  }

  disconnectedCallback() {
    formService.unlisten(this.onSettingsChange);
    clearTimeout(this.holdTimer);
  }

  componentWillLoad() {
    validationService.listen();
    this.hasLabelContent = hasContent(this.el);
    this.showValue();
    this.startValue = this.value;
  }

  componentDidLoad() {
    this.updateForm();

    // The browser only does this while the page loads, and maybe before there is something to focus.
    if (this.el.autofocus) {
      this.el.focus();
    }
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

  @Watch('value')
  onValueChange() {
    if (this.value !== this.shownValue) {
      this.showValue();
    }
  }

  /** Shows a value from code, in the way that the type or the mask wants it. */
  @Watch('type')
  @Watch('mask')
  @Watch('maskPlaceholder')
  @Watch('maskLetters')
  @Watch('fractionDigits')
  @Watch('maxFractionDigits')
  @Watch('step')
  @Watch('currency')
  showValue() {
    // Frameworks can pass on a missing value.
    let value = this.value ?? '';

    this.parsedMask = this.mask
      ? maskService.parse(this.mask, this.maskLetters, this.maskPlaceholder)
      : undefined;

    if (this.parsedMask) {
      this.characters = maskService.read(this.parsedMask, value);
      value = maskService.format(this.parsedMask, this.characters);
    } else if (this.isNumber()) {
      value = numberService.format(value, this.decimals());
    }

    this.committedValue = value;
    this.shownValue = value;
    this.value = value;
    this.showText(value);
  }

  @Watch('value')
  @Watch('type')
  @Watch('mask')
  @Watch('min')
  @Watch('max')
  @Watch('maxLength')
  @Watch('errorMessages')
  @Watch('isDisabled')
  @Watch('isReadonly')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  updateForm() {
    updateTextForm(this, this.input, this.mask ? 'text' : this.type);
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
    const hasCurrency = this.isNumber() && !!this.currency;
    const attributes = controlAttributes(this);

    return (
      <Host>
        <TextField
          field={this}
          onLabelChange={() => (this.hasLabelContent = hasContent(this.el))}
        >
          {this.iconPosition !== 'end' && this.renderIcon()}

          {hasCurrency && (
            <span id="currency" part="currency" class="currency">
              {numberService.currencySymbol(this.currency ?? '')}
            </span>
          )}

          {/* The browser sends a form on Enter, but only finds the one around it from here. */}
          <form class="form" noValidate onSubmit={event => this.onEnter(event)}>
            <input
              ref={input => (this.input = input)}
              {...attributes}
              {...this.numberAttributes()}
              aria-describedby={
                hasCurrency
                  ? `currency ${attributes['aria-describedby']}`
                  : attributes['aria-describedby']
              }
              type={this.nativeType()}
              inputMode={this.keyboard()}
              autocomplete={this.autocomplete}
              placeholder={this.placeholder || undefined}
              value={this.text}
              onInput={event => this.onInput(event as InputEvent)}
              onCompositionend={() => this.onEdit()}
              onKeyDown={event => this.onKeyDown(event)}
              onFocus={() => this.onFocus()}
              onBlur={() => this.onBlur()}
            />
          </form>

          {this.hasClearButton && this.text && this.canChange() && (
            <button
              part="clear"
              class="clear"
              type="button"
              // The keyboard can already empty a field, so it doesn't need another stop.
              tabindex={-1}
              // Keeps the focus in the field.
              onMouseDown={event => event.preventDefault()}
              onClick={() => this.clear()}
            >
              <zwe-icon name="x" label={this.clearLabel}></zwe-icon>
            </button>
          )}

          {this.iconPosition === 'end' && this.renderIcon()}

          {this.isNumber() && this.canChange() && (
            <div class="steps">
              {this.renderStepButton(1)}

              {this.renderStepButton(-1)}
            </div>
          )}
        </TextField>
      </Host>
    );
  }

  private renderIcon() {
    return (
      this.icon && (
        <zwe-icon part="icon" class="icon" name={this.icon}></zwe-icon>
      )
    );
  }

  private renderStepButton(direction: StepDirection) {
    const isUp = direction > 0;

    return (
      <button
        part={isUp ? 'increase' : 'decrease'}
        class="step"
        type="button"
        // The arrow keys do the same, so it doesn't need another stop.
        tabindex={-1}
        // Keeps the focus in the field.
        onMouseDown={event => event.preventDefault()}
        onPointerDown={event => this.onStepPress(event, direction)}
        onPointerUp={() => this.endHold()}
        onPointerLeave={() => this.endHold()}
        onPointerCancel={() => this.endHold()}
        // Touch screens would open a menu while people hold the button.
        onContextMenu={event => event.preventDefault()}
        onClick={() => this.onStepClick(direction)}
      >
        <zwe-icon
          name={isUp ? 'chevron-up' : 'chevron-down'}
          label={isUp ? this.increaseLabel : this.decreaseLabel}
        ></zwe-icon>
      </button>
    );
  }

  /** Tells screen readers that the arrow keys change the number, and between which limits. */
  private numberAttributes() {
    if (!this.isNumber()) {
      return {};
    }

    return {
      role: 'spinbutton',
      'aria-valuenow': this.value || undefined,
      'aria-valuemin': this.min,
      'aria-valuemax': this.max,
    };
  }

  private canChange() {
    return !isOff(this) && !this.isReadonly;
  }

  /** A mask wins over the type, as both decide what people can type. */
  private isNumber() {
    return this.type === 'number' && !this.mask;
  }

  /**
   * The browser's own number field can't tell what is typed when it is not a number, and changes with the scroll wheel.
   * The one for email addresses doesn't tell where the caret is, which a mask needs.
   */
  private nativeType() {
    if (this.type === 'number' || (this.mask && this.type === 'email')) {
      return 'text';
    }

    return this.type;
  }

  /** Which keys phones show. */
  private keyboard() {
    if (this.parsedMask) {
      return maskService.isNumeric(this.parsedMask) ? 'numeric' : undefined;
    }

    // The number keys of iPhones have no minus.
    if (!this.isNumber() || (this.min ?? 0) < 0) {
      return undefined;
    }

    return this.decimals().max > 0 ? 'decimal' : 'numeric';
  }

  private decimals() {
    return numberService.decimals(this);
  }

  private onInput(event: InputEvent) {
    // Changing the text while a keyboard still composes a word would break the word.
    if (event.isComposing && (this.parsedMask || this.isNumber())) {
      return;
    }

    this.onEdit(event);
  }

  private onEdit(event?: InputEvent) {
    const { input } = this;

    if (!input) {
      return;
    }

    if (this.parsedMask) {
      this.onMaskEdit(input, this.parsedMask, event);
    } else if (this.isNumber()) {
      this.onNumberEdit(input, event);
    } else {
      this.showText(input.value);
      this.changeValue(input.value);
    }
  }

  private onMaskEdit(input: HTMLInputElement, mask: Mask, event?: InputEvent) {
    const wasComplete = maskService.isComplete(mask, this.characters);

    const { characters, caret } = maskService.edit(mask, this.characters, {
      before: this.text,
      after: input.value,
      caret: input.selectionStart ?? input.value.length,
      isForward: !!event?.inputType?.endsWith('Forward'),
    });

    this.characters = characters;
    this.showText(maskService.show(mask, characters));
    input.setSelectionRange(caret, caret);
    this.changeValue(maskService.format(mask, characters));

    if (!wasComplete && maskService.isComplete(mask, characters)) {
      this.zweComplete.emit({ value: this.value });
    }
  }

  private onNumberEdit(input: HTMLInputElement, event?: InputEvent) {
    const caret = input.selectionStart ?? input.value.length;

    // In many languages, the number keys have a comma. In a pasted text, it could also separate thousands.
    const text =
      event?.data === ',' ? input.value.replace(',', '.') : input.value;

    if (numberService.canBeNumber(text)) {
      this.showText(text);
      input.setSelectionRange(caret, caret);
      this.changeValue(numberService.toValue(text));
    } else {
      const before = Math.max(0, caret - (text.length - this.text.length));
      this.showText(this.text);
      input.setSelectionRange(before, before);
    }
  }

  private onFocus() {
    const { input, parsedMask } = this;

    if (!input || !parsedMask || this.isReadonly) {
      return;
    }

    this.showText(maskService.show(parsedMask, this.characters));

    // A click places the caret after this event.
    setTimeout(() => {
      if (this.el.shadowRoot?.activeElement !== input) {
        return;
      }

      const caret = maskService.firstEmpty(parsedMask, this.characters);

      input.setSelectionRange(
        caret === parsedMask.positions.length ? 0 : caret,
        caret,
      );
    });
  }

  private onBlur() {
    // Another window has the focus now. People can come back and go on, for example after copying something.
    this.commitWithoutFocus();
  }

  private onKeyDown(event: KeyboardEvent) {
    const { parsedMask } = this;

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      this.onArrowKey(event);

      return;
    }

    // Escape takes back what is typed in a mask. Without a change, it can still close a dialog.
    if (
      event.key !== 'Escape' ||
      !parsedMask ||
      this.value === this.committedValue
    ) {
      return;
    }

    event.preventDefault();
    this.characters = maskService.read(parsedMask, this.committedValue);
    this.showText(maskService.show(parsedMask, this.characters));
    this.changeValue(this.committedValue);
  }

  private onArrowKey(event: KeyboardEvent) {
    // With another key, the browser selects text or goes to another page.
    const hasOtherKey =
      event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;

    if (
      !this.isNumber() ||
      !this.canChange() ||
      hasOtherKey ||
      event.isComposing
    ) {
      return;
    }

    // Otherwise the caret moves too.
    event.preventDefault();
    this.stepNumber(event.key === 'ArrowUp' ? 1 : -1);
  }

  private onStepPress(event: PointerEvent, direction: StepDirection) {
    this.hasRepeated = false;

    if (event.button !== 0) {
      return;
    }

    // On touch screens, the focus would open the keyboard over the page.
    if (event.pointerType === 'mouse') {
      this.input?.focus();
    }

    const repeat = () => {
      this.holdTimer = window.setTimeout(repeat, HOLD_INTERVAL);
      this.hasRepeated = true;
      this.stepNumber(direction);
    };

    clearTimeout(this.holdTimer);
    this.holdTimer = window.setTimeout(repeat, HOLD_DELAY);
  }

  private onStepClick(direction: StepDirection) {
    if (!this.hasRepeated) {
      this.stepNumber(direction);
      this.commitWithoutFocus();
    }

    this.hasRepeated = false;
  }

  private endHold() {
    if (this.holdTimer === undefined) {
      return;
    }

    clearTimeout(this.holdTimer);
    this.holdTimer = undefined;

    if (this.hasRepeated) {
      this.commitWithoutFocus();
    }
  }

  private stepNumber(direction: StepDirection) {
    // The page can turn the field off while people hold a button, which then disappears.
    if (!this.canChange()) {
      this.endHold();

      return;
    }

    const value = numberService.step(this.value, direction, {
      step: this.step,
      min: this.min,
      max: this.max,
      decimals: this.decimals(),
    });

    this.showText(value);
    this.changeValue(value);
  }

  private onEnter(event: Event) {
    event.preventDefault();
    this.commit();
    validationService.submit(this.internals.form);
  }

  private clear() {
    this.characters = [];
    this.showText('');
    this.changeValue('');
    this.commit();
    this.input?.focus();
  }

  /** With the focus, people may go on, and leaving the field commits. */
  private commitWithoutFocus() {
    if (this.el.shadowRoot?.activeElement !== this.input) {
      this.commit();
    }
  }

  /** Finishes the text when people are done with it, and tells about the change. */
  private commit() {
    if (this.isReadonly) {
      return;
    }

    let { value } = this;

    if (this.parsedMask) {
      this.characters = maskService.finish(this.parsedMask, this.characters);
      value = maskService.format(this.parsedMask, this.characters);
    } else if (this.isNumber()) {
      value = numberService.limit(value, {
        min: this.min,
        max: this.max,
        decimals: this.decimals(),
      });
    }

    this.showText(value);
    this.changeValue(value);

    if (value !== this.committedValue) {
      this.committedValue = value;
      this.zweChange.emit({ value });
    }
  }

  /** Takes over a value from a person. */
  private changeValue(value: string) {
    if (value === this.value) {
      return;
    }

    this.shownValue = value;
    this.value = value;
    this.zweInput.emit({ value });
  }

  private showText(text: string) {
    this.text = text;

    // Right away, because the next change of the browser starts from it.
    if (this.input && this.input.value !== text) {
      this.input.value = text;
    }
  }
}
