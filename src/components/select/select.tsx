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
import type {
  SelectChangeDetail,
  SelectItem,
  SelectOption,
  SelectOptionGroup,
} from '@models/select.model';
import { formService } from '@services/form.service';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { updateTooltipIcon } from '@components/_internal/label-tooltip/label-tooltip';
import { validationService } from '@services/validation.service';
import { isOff } from '@components/_internal/field/field';
import { onInvalid, setProblem } from '@utils/form-errors';
import {
  OPTION_ATTRIBUTES,
  SelectField,
  closeMenu,
  controlOf,
  hasLabelSlot,
  markedValues,
  onSelectLeave,
  readItems,
  syncMenu,
} from '@components/_internal/select-field/select-field';

/**
 * A field where people choose one option from a menu. It takes part in a surrounding form like the browser's own select.
 * Put `option` and `optgroup` tags inside, like in the browser's own select, or set `options` from code.
 *
 * @slot label - Rich label content. Replaces the `label` property.
 * @part label - The label above the field.
 * @part box - The box around the text, the clear button and the arrow.
 * @part control - The text in the box.
 * @part clear - The button that empties the field.
 * @part arrow - The arrow at the end of the box.
 * @part menu - The menu with the options.
 * @part filter - The field to search in the options.
 * @part group-label - The heading of a group of options.
 * @part option - An option in the menu.
 * @part errors - The errors below the field.
 */
@Component({
  tag: 'zwe-select',
  styleUrl: 'select.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweSelect {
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

  /** The value of the selected option, or an empty text. Starts with the option that has `selected`. */
  @Prop({ mutable: true }) value = '';

  /** The options, from code. Without it, they come from the `option` and `optgroup` tags inside the element. */
  @Prop() options?: (SelectOption | SelectOptionGroup)[];

  /** What the field shows while nothing is selected. */
  @Prop() placeholder = 'Select';

  /** Shows a field above the options to search in them. */
  @Prop() hasFilter = false;

  /** The hint in the filter, which screen readers also announce. */
  @Prop() filterLabel = 'Filter';

  /** What the menu shows when there are no options, or none that fit the filter. */
  @Prop() emptyLabel = 'No results';

  /** Shows a button that empties the field while something is selected. */
  @Prop() hasClearButton = false;

  /** What screen readers announce for the clear button. */
  @Prop() clearLabel = 'Clear';

  /**
   * The look of the field: a border on all sides, only a line below it, or a light background without a border.
   * By default `outlined`, or what the app chose with `formService`.
   */
  @Prop({ reflect: true }) variant?: FieldVariant;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Whether the form can only be sent when something is selected. */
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

  /** All options, also the ones that the filter hides. */
  @State() items: SelectItem[] = [];

  @State() isOpen = false;

  /** The line that the keyboard or the mouse is at, or -1. */
  @State() activeIndex = -1;

  @State() filter = '';

  /** Fires after a person changes what is selected, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<SelectChangeDetail>;

  readonly isMultiple = false;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private observer?: MutationObserver;
  private startValue = '';
  private readonly onSettingsChange = () => forceUpdate(this);

  connectedCallback() {
    formService.listen(this.onSettingsChange);
    // The settings can have changed while it was not on the page.
    this.onSettingsChange();

    this.observer = new MutationObserver(() => {
      this.adoptMarked();
      this.updateItems();
    });

    this.observer.observe(this.el, {
      attributeFilter: OPTION_ATTRIBUTES,
      characterData: true,
      childList: true,
      subtree: true,
    });
  }

  disconnectedCallback() {
    formService.unlisten(this.onSettingsChange);
    this.observer?.disconnect();
    closeMenu(this);
  }

  componentWillLoad() {
    validationService.listen();
    this.hasLabelContent = hasLabelSlot(this.el);
    this.startValue = this.value;
    this.adoptMarked();
    this.items = readItems(this);
  }

  componentDidLoad() {
    this.updateForm();

    // The browser only does this while the page loads, and maybe before there is something to focus.
    if (this.el.autofocus) {
      this.el.focus();
    }
  }

  componentDidRender() {
    syncMenu(this);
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

  @Watch('options')
  updateItems() {
    this.items = readItems(this);
  }

  @Watch('items')
  @Watch('value')
  @Watch('errorMessages')
  @Watch('isDisabled')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  updateForm() {
    const item = this.items.find(each => this.isSelected(each));
    const isSent = !!item && !item.isDisabled && !isOff(this);

    this.internals.setFormValue(isSent ? item.value : null, this.value ?? '');

    setProblem(
      this,
      this.isRequired && !item?.value && !isOff(this) ? 'required' : undefined,
      controlOf(this),
    );

    if (isOff(this) && this.isOpen) {
      closeMenu(this);
    }
  }

  @Listen('invalid')
  onInvalid(event: Event) {
    onInvalid(this, event);
  }

  @Listen('focusout')
  onLeave(event: FocusEvent) {
    onSelectLeave(this, event);
  }

  isSelected({ value }: SelectItem) {
    // Frameworks can pass on a missing value.
    return value === (this.value ?? '');
  }

  selectedText() {
    return this.items.find(item => this.isSelected(item))?.label ?? '';
  }

  choose(item: SelectItem) {
    this.changeValue(item.value);
  }

  clear() {
    this.changeValue('');
  }

  componentWillRender() {
    updateTooltipIcon(this);
  }

  render() {
    return (
      <Host>
        <SelectField
          field={this}
          onLabelChange={() => (this.hasLabelContent = hasLabelSlot(this.el))}
        ></SelectField>
      </Host>
    );
  }

  private changeValue(value: string) {
    if (value !== this.value) {
      this.value = value;
      this.zweChange.emit({ value });
    }
  }

  /** Takes over an option that is selected in the markup, also if it comes later. */
  private adoptMarked() {
    if (!this.options && !this.value && !this.startValue) {
      this.value = markedValues(this.el).at(-1) ?? '';
      this.startValue = this.value;
    }
  }
}
