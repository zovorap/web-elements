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
import type { TextareaChangeDetail } from '@models/textarea.model';
import { formService } from '@services/form.service';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { updateTooltipIcon } from '@components/_internal/label-tooltip/label-tooltip';
import { validationService } from '@services/validation.service';
import { hasContent } from '@components/_internal/field/field';
import { onInvalid, onLeave } from '@utils/form-errors';
import {
  TextField,
  controlAttributes,
  updateTextForm,
} from '@components/_internal/text-field/text-field';

/**
 * A field for text of several lines. It takes part in a surrounding form like the browser's own textarea.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part label - The label above the field.
 * @part box - The box around the text.
 * @part control - The browser's own textarea inside the box.
 * @part errors - The errors below the field.
 * @part counter - The number of characters.
 */
@Component({
  tag: 'zwe-textarea',
  styleUrl: 'textarea.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweTextarea {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label text. */
  @Prop() label = '';

  /**
   * Explains the field on a question mark icon next to the label. Only use it for something that needs an explanation.
   * It is a text or simple HTML, or from code an object with that as `content` and your own `icon`.
   */
  @Prop() tooltip?: string | LabelTooltipOptions;

  /** Name of the field in the form. */
  @Prop({ reflect: true }) name?: string;

  /** The text in the field. */
  @Prop({ mutable: true }) value = '';

  /** An example or a hint, shown while the field is empty. */
  @Prop() placeholder = '';

  /** Height in lines. By default 3, or 1 with `is-auto-sized`. */
  @Prop() rows?: number;

  /** Whether the field grows with its text, so that it never scrolls. */
  @Prop({ reflect: true }) isAutoSized = false;

  /**
   * The look of the field: a border on all sides, only a line below it, or a light background without a border.
   * By default `outlined`, or what the app chose with `formService`.
   */
  @Prop({ reflect: true }) variant?: FieldVariant;

  /** How many characters fit. People can type more, but then the form can't be sent. */
  @Prop() maxLength?: number;

  /** Shows how many characters there are, and how many fit. */
  @Prop() hasCounter = false;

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

  /** Fires after every change that a person makes, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweInput!: EventEmitter<TextareaChangeDetail>;

  /** Fires when a person has changed the text and then leaves the field. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<TextareaChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private textarea?: HTMLTextAreaElement;
  private startValue = '';
  /** The value from the last change by a person. If `value` is another one, code has changed it. */
  private typedValue = '';
  /** The value of the last `zweChange`, or a later one from code. */
  private committedValue = '';
  private readonly onSettingsChange = () => forceUpdate(this);

  connectedCallback() {
    formService.listen(this.onSettingsChange);
    // The settings can have changed while it was not on the page.
    this.onSettingsChange();
  }

  disconnectedCallback() {
    formService.unlisten(this.onSettingsChange);
  }

  componentWillLoad() {
    validationService.listen();
    this.hasLabelContent = hasContent(this.el);
    this.onValueChange();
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
    // Frameworks can pass on a missing value. The browser turns every line break into this one too.
    const value = (this.value ?? '').replace(/\r\n?/g, '\n');

    if (value !== this.typedValue) {
      this.typedValue = value;
      this.committedValue = value;
    }

    this.value = value;

    // Right away, because code can undo a change before the next render.
    if (this.textarea && this.textarea.value !== value) {
      this.textarea.value = value;
    }
  }

  @Watch('value')
  @Watch('maxLength')
  @Watch('errorMessages')
  @Watch('isDisabled')
  @Watch('isReadonly')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  updateForm() {
    updateTextForm(this, this.textarea);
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
    return (
      <Host>
        <TextField
          field={this}
          onLabelChange={() => (this.hasLabelContent = hasContent(this.el))}
        >
          <div class={{ sizer: true, '--auto': this.isAutoSized }}>
            <textarea
              ref={textarea => (this.textarea = textarea)}
              {...controlAttributes(this)}
              rows={this.rows ?? (this.isAutoSized ? 1 : 3)}
              placeholder={this.placeholder || undefined}
              value={this.value}
              onInput={() => this.onInput()}
              onBlur={() => this.commit()}
            ></textarea>

            {/* Has the same text in the same place, so the textarea gets its height. */}
            {this.isAutoSized && (
              <div class="copy" aria-hidden="true">
                {/* The browser leaves out a line break at the end. */}
                {`${this.value || this.placeholder}\u200b`}
              </div>
            )}
          </div>
        </TextField>
      </Host>
    );
  }

  private onInput() {
    const value = this.textarea?.value ?? '';
    this.typedValue = value;
    this.value = value;
    this.zweInput.emit({ value });
  }

  private commit() {
    const { value } = this;

    if (value !== this.committedValue) {
      this.committedValue = value;
      this.zweChange.emit({ value });
    }
  }
}
