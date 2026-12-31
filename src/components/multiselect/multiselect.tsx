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
  MultiselectChangeDetail,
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
 * A field where people choose any number of options from a menu. The form gets one entry for each of them.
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
  tag: 'zwe-multiselect',
  styleUrl: 'multiselect.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweMultiselect {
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

  /** The values of the selected options. Set a new array to change it. Starts with the options that have `selected`. */
  @Prop({ mutable: true }) value: string[] = [];

  /** The options, from code. Without it, they come from the `option` and `optgroup` tags inside the element. */
  @Prop() options?: (SelectOption | SelectOptionGroup)[];

  /** What the field shows while nothing is selected. */
  @Prop() placeholder = 'Select';

  /** How many labels the closed field shows. If more are selected, it shows `countLabel`. */
  @Prop() maxLabels = 2;

  /** What the closed field shows instead of many labels. `{count}` becomes the number. */
  @Prop() countLabel = '{count} selected';

  /** Adds a line with this label above the options, that selects all of them. With a filter, only what it shows. */
  @Prop() selectAllLabel = '';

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
  zweChange!: EventEmitter<MultiselectChangeDetail>;

  readonly isMultiple = true;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private observer?: MutationObserver;
  private startValue: string[] = [];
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
    this.value = JSON.parse(state);
  }

  @Watch('options')
  updateItems() {
    this.items = readItems(this);
  }

  @Watch('items')
  @Watch('name')
  @Watch('value')
  @Watch('errorMessages')
  @Watch('isDisabled')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  updateForm() {
    const items = this.items.filter(item => this.isSelected(item));
    const data = new FormData();

    if (this.name && !isOff(this)) {
      for (const { value } of items.filter(({ isDisabled }) => !isDisabled)) {
        data.append(this.name, value);
      }
    }

    this.internals.setFormValue(data, JSON.stringify(this.value ?? []));

    setProblem(
      this,
      this.isRequired && !items.length && !isOff(this) ? 'required' : undefined,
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
    return !!this.value?.includes(value);
  }

  selectedText() {
    const labels = this.items
      .filter(item => this.isSelected(item))
      .map(({ label }) => label);

    return labels.length > this.maxLabels
      ? this.countLabel.replace('{count}', labels.length.toLocaleString())
      : labels.join(', ');
  }

  /** "Select all" leaves disabled options as they are, and the ones that the filter hides. */
  choose(item: SelectItem, shown: SelectItem[]) {
    const items = item.isSelectAll
      ? shown.filter(each => !each.isSelectAll && !each.isDisabled)
      : [item];

    const values = items.map(({ value }) => value);
    const others = (this.value ?? []).filter(value => !values.includes(value));
    const isRemoving = items.every(each => this.isSelected(each));
    this.changeValue(isRemoving ? others : [...others, ...values]);
  }

  /** Leaves disabled options as they are. */
  clear() {
    const kept = this.items.filter(
      item => item.isDisabled && this.isSelected(item),
    );

    this.changeValue(kept.map(({ value }) => value));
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

  private changeValue(value: string[]) {
    this.value = value;
    this.zweChange.emit({ value });
  }

  /** Takes over options that are selected in the markup, also if they come later. */
  private adoptMarked() {
    if (!this.options && !this.value?.length && !this.startValue?.length) {
      this.value = markedValues(this.el);
      this.startValue = this.value;
    }
  }
}
