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
  areButtons,
  areSmallButtons,
  buttonShape,
  measureMissingWidth,
  optionsClass,
  optionsStyle,
} from '@utils/button-group';
import type { ChoiceVariant } from '@models/button-group.model';
import { isChecked, optionsOf, requiredMessage, getValue } from '@utils/form';
import type { Orientation } from '@models/form.model';
import type {
  CheckboxGroupChangeDetail,
  CheckedAmount,
} from '@models/checkbox-group.model';

const OPTION_TAG = 'zwe-checkbox';

/**
 * A question with several options, of which people choose any number.
 * It takes part in a surrounding form, which gets one entry for every checked box.
 *
 * @slot - One or more `zwe-checkbox` elements. They can be inside other tags, such as a grid.
 * @part label - The label above the options.
 * @part options - The box around the options.
 * @part select-all - The checkbox that checks all the others.
 */
@Component({
  tag: 'zwe-checkbox-group',
  styleUrl: 'checkbox-group.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweCheckboxGroup {
  @Element() el!: HTMLElement;

  @AttachInternals() internals!: ElementInternals;

  /** Label above the options. Screen readers announce it with them, so always set it. */
  @Prop() label = '';

  /** Name of the field in the form. Use it here or on the checkboxes, not on both. */
  @Prop({ reflect: true }) name?: string;

  /** The values of the checked boxes. Set a new array to change it. Starts with the boxes that have `is-checked`. */
  @Prop({ mutable: true }) value?: string[];

  /** Adds a checkbox with this label above the others, that checks or unchecks all of them. */
  @Prop() selectAllLabel = '';

  /** Shows the options as buttons. Merged ones have no gap, and go below each other when a row doesn't fit. */
  @Prop({ reflect: true }) variant: ChoiceVariant = 'default';

  /** Puts the options below each other or next to each other. By default, only buttons are next to each other. */
  @Prop() orientation?: Orientation;

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Whether the form can only be sent when at least one box is checked. */
  @Prop({ reflect: true }) isRequired = false;

  /** Whether a `<fieldset disabled>` around it turns it off. */
  @State() isFieldsetDisabled = false;

  /** The width that a row of merged buttons needs, if there is less. The buttons are stacked then. */
  @State() missingWidth?: number;

  @State() checkedAmount: CheckedAmount = 'none';

  /** Fires after a person checks or unchecks a box, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<CheckboxGroupChangeDetail>;

  private optionsBox?: HTMLElement;
  private observer?: MutationObserver;
  private startValue: string[] = [];

  connectedCallback() {
    this.observer = new MutationObserver(changes =>
      this.adopt(
        changes
          .filter(({ attributeName }) => attributeName === 'is-checked')
          .map(({ target }) => target),
      ),
    );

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
    if (!this.value) {
      this.adopt([]);
    }

    this.startValue = this.value ?? [];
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
  }

  formStateRestoreCallback(state: string) {
    this.value = JSON.parse(state);
  }

  /** Passes the state on to the checkboxes and to the form. */
  @Watch('name')
  @Watch('value')
  @Watch('isDisabled')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  @Watch('selectAllLabel')
  @Watch('variant')
  @Watch('orientation')
  @Watch('missingWidth')
  update() {
    const isOff = this.isOff();
    const options = this.options();
    // "Select all" is the first button.
    const offset = this.selectAllLabel ? 1 : 0;

    for (const [index, option] of options.entries()) {
      option.isChecked = this.isIncluded(option);
      option.isGroupDisabled = isOff;
      option.isSmallButton = areSmallButtons(this.variant);
      option.buttonShape = buttonShape(
        this,
        index + offset,
        options.length + offset,
      );
    }

    const enabled = this.enabledOptions();
    const checked = enabled.filter(option => this.isIncluded(option));

    if (checked.length === 0) {
      this.checkedAmount = 'none';
    } else {
      this.checkedAmount = checked.length < enabled.length ? 'some' : 'all';
    }

    const data = new FormData();

    if (this.name) {
      for (const option of checked) {
        data.append(this.name, option.value);
      }
    }

    this.internals.setFormValue(data, JSON.stringify(this.value ?? []));

    if (
      this.isRequired &&
      !isOff &&
      !options.some(option => this.isIncluded(option))
    ) {
      this.internals.setValidity(
        { valueMissing: true },
        requiredMessage('radio'),
        enabled[0],
      );
    } else {
      this.internals.setValidity({});
    }
  }

  // The event of a checkbox doesn't bubble, but it does pass the group on its way down.
  @Listen('zweChange', { capture: true })
  onOptionChange({ target }: Event) {
    if (!this.options().some(option => option === target)) {
      return;
    }

    this.adopt([target as Node]);
    this.zweChange.emit({ value: this.value ?? [] });
  }

  render() {
    const isOff = this.isOff();
    const isButtonLook = areButtons(this.variant);

    return (
      <Host>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset can't be labelled by a hidden legend */}
        <div
          class="group"
          role="group"
          // Focusable from code, so that the browser can go here when a required choice is missing.
          tabindex={-1}
          aria-labelledby={this.label ? 'label' : undefined}
          aria-disabled={isOff ? 'true' : undefined}
          onFocus={() => this.focusFirst()}
        >
          {this.label && (
            <span
              id="label"
              part="label"
              class={{ label: true, '--disabled': isOff }}
            >
              {this.label}
            </span>
          )}

          {!isButtonLook && this.renderSelectAll()}

          <div
            ref={box => (this.optionsBox = box)}
            part="options"
            class={optionsClass(this)}
            style={optionsStyle(this)}
          >
            {isButtonLook && this.renderSelectAll()}

            <slot></slot>
          </div>
        </div>
      </Host>
    );
  }

  /** Between the buttons it is a button too. Otherwise it stands above the options. */
  private renderSelectAll() {
    if (!this.selectAllLabel) {
      return null;
    }

    const shape = buttonShape(this, 0, this.options().length + 1);

    return (
      <zwe-checkbox
        part="select-all"
        class={{ 'select-all': !shape }}
        label={this.selectAllLabel}
        isChecked={this.checkedAmount === 'all'}
        isIndeterminate={this.checkedAmount === 'some'}
        isDisabled={this.isOff()}
        buttonShape={shape}
        isSmallButton={areSmallButtons(this.variant)}
        onZweChange={event => this.toggleAll(event.detail.isChecked)}
      ></zwe-checkbox>
    );
  }

  private focusFirst() {
    const selectAll = this.el.shadowRoot?.querySelector(OPTION_TAG);
    (selectAll ?? this.enabledOptions()[0])?.focus();
  }

  private isOff() {
    return this.isDisabled || this.isFieldsetDisabled;
  }

  private options() {
    return optionsOf<HTMLZweCheckboxElement>(this.el, OPTION_TAG);
  }

  private enabledOptions() {
    return this.isOff()
      ? []
      : this.options().filter(option => !option.isDisabled);
  }

  private isIncluded(option: HTMLZweCheckboxElement) {
    return !!this.value?.includes(getValue(option));
  }

  /**
   * Takes over boxes that were checked by a person, in the markup or from code, and the given ones if they
   * were unchecked. Values without a box stay, because their box may still be added.
   */
  private adopt(changed: Node[]) {
    const options = this.options();

    const removed = options
      .filter(option => changed.includes(option) && !isChecked(option))
      .map(getValue);

    const added = options
      .filter(option => isChecked(option) && !this.isIncluded(option))
      .map(getValue);

    if (added.length || removed.some(value => this.value?.includes(value))) {
      this.value = [
        ...(this.value ?? []).filter(value => !removed.includes(value)),
        ...added,
      ];
    } else {
      this.update();
    }
  }

  /** Leaves disabled boxes as they are. */
  private toggleAll(isEveryChecked: boolean) {
    const values = this.enabledOptions().map(getValue);
    const others = (this.value ?? []).filter(value => !values.includes(value));
    this.value = isEveryChecked ? [...others, ...values] : others;
    this.zweChange.emit({ value: this.value });
  }
}
