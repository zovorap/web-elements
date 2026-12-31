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
import type {
  CalendarChangeDetail,
  DisabledDates,
} from '@models/calendar.model';
import type { DatepickerChangeDetail } from '@models/datepicker.model';
import type { FieldVariant } from '@models/field.model';
import type {
  FormError,
  FormErrorMessages,
  FormErrorType,
} from '@models/form.model';
import { dropdownService } from '@services/dropdown.service';
import { formService } from '@services/form.service';
import type { LabelTooltipOptions } from '@models/tooltip.model';
import { updateTooltipIcon } from '@components/_internal/label-tooltip/label-tooltip';
import { validationService } from '@services/validation.service';
import { Field, hasContent, isOff } from '@components/_internal/field/field';
import {
  findLocale,
  findRangeProblem,
  readRange,
  validDate,
  writeRange,
} from '@utils/date';
import {
  hasErrors,
  isLeaving,
  onInvalid,
  onLeave,
  setProblem,
} from '@utils/form-errors';
import { dateTextService } from './date-text.service';

/**
 * A field for a date, or for a first and a last day. People type it in the order of their language, or choose it from
 * a calendar. It takes part in a surrounding form like the browser's own fields.
 *
 * @slot - Rich label content. Replaces the `label` property.
 * @part label - The label above the field.
 * @part box - The box around the text and the buttons.
 * @part control - The browser's own input inside the box.
 * @part clear - The button that empties the field.
 * @part toggle - The button that opens the calendar.
 * @part popup - The box around the calendar.
 * @part errors - The errors below the field.
 */
@Component({
  tag: 'zwe-datepicker',
  styleUrl: 'datepicker.scss',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class ZweDatepicker {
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

  /**
   * The date as `yyyy-mm-dd`, such as `2026-12-31`, in every language. With `is-range`, two dates with a slash in
   * between: `2026-12-24/2026-12-31`. Empty while there is no date, or one that doesn't exist.
   */
  @Prop({ mutable: true }) value = '';

  /** Asks for a first and a last day instead of a single date. */
  @Prop({ reflect: true }) isRange = false;

  /** The first date that people can choose, as `yyyy-mm-dd`. */
  @Prop() min?: string;

  /** The last date that people can choose, as `yyyy-mm-dd`. */
  @Prop() max?: string;

  /**
   * Dates that people can't choose, as `yyyy-mm-dd` with spaces in between. From code, it can also be a list, or a
   * function that gets a date and returns whether it is disabled. A range can go over them, but not start or end there.
   */
  @Prop() disabledDates?: DisabledDates;

  /**
   * The language that decides the order of the day, the month and the year, and the names in the calendar, such as `nl`
   * or `en-CA`. By default the `lang` of the page. If that has no region, the region comes from the browser.
   */
  @Prop() locale?: string;

  /** The day that weeks start with, from 1 for Monday to 7 for Sunday. By default what is usual in the region. */
  @Prop() firstDayOfWeek?: number;

  /** The hint in the empty field. By default the order to type in, such as `mm/dd/yyyy`. */
  @Prop() placeholder?: string;

  /**
   * The look of the field: a border on all sides, only a line below it, or a light background without a border.
   * By default `outlined`, or what the app chose with `formService`.
   */
  @Prop({ reflect: true }) variant?: FieldVariant;

  /** Shows a button that empties the field while there is something in it. */
  @Prop() hasClearButton = false;

  /** What screen readers announce for the clear button. */
  @Prop() clearLabel = 'Clear';

  /** What screen readers announce for the button that opens the calendar, and for the calendar. */
  @Prop() calendarLabel = 'Choose a date';

  /**
   * Keeps the calendar closed when people click in the field or go there with the Tab key. The button with the calendar
   * and the arrow down key still open it. On touch screens only the button does, because the keyboard also opens there.
   */
  @Prop() shouldStayClosedOnFocus = false;

  /** Shows a button in the calendar that chooses today. */
  @Prop() hasTodayButton = false;

  /** The text of the button that chooses today. */
  @Prop() todayLabel = 'Today';

  /** What screen readers announce for the arrow back in the calendar. */
  @Prop() previousLabel = 'Previous';

  /** What screen readers announce for the arrow forward in the calendar. */
  @Prop() nextLabel = 'Next';

  /** What screen readers announce after the month in the calendar, which is a button. */
  @Prop() monthLabel = 'choose a month';

  /** What screen readers announce after the year in the calendar, which is a button. */
  @Prop() yearLabel = 'choose a year';

  /** Stops people from changing it, and leaves it out of the form. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Stops people from changing it, but they can still select the text, and the form sends it. */
  @Prop({ reflect: true }) isReadonly = false;

  /** Whether the form can only be sent when there is a date in the field. */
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

  /** What the field shows, also if it is not a date. */
  @State() text = '';

  @State() isOpen = false;

  /** Fires after every change that a person makes to the value, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweInput!: EventEmitter<DatepickerChangeDetail>;

  /**
   * Fires when a person has changed the date and then leaves the field or presses Enter, chooses one in the calendar, or
   * clears the field. It doesn't bubble.
   */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<DatepickerChangeDetail>;

  /** What is wrong, also while people don't see it yet. */
  problem?: FormErrorType;

  private input?: HTMLInputElement;
  private popup?: HTMLElement;
  /** What had the focus when the calendar opened. */
  private opener?: HTMLElement;
  /** Whether the focus goes to the calendar when it opens, or stays in the text so that people can go on typing. */
  private shouldEnter = false;
  /** What people pressed last: `mouse`, `touch` or `pen`. The click itself doesn't tell in every browser. */
  private pointerType = '';
  private startValue = '';
  /** The value that `text` belongs to. If `value` is another one, code has changed it. */
  private shownValue = '';
  /** The value of the last `zweChange`, or a later one from code. */
  private committedValue = '';
  private readonly onSettingsChange = () => forceUpdate(this);

  /** For the texts of errors. */
  get errorValues() {
    const format = this.format();

    const write = (date?: string) =>
      validDate(date) ? dateTextService.writeDate(format, date as string) : '';

    return {
      min: write(this.min),
      max: write(this.max),
      format: dateTextService.hint(format, this.isRange),
    };
  }

  connectedCallback() {
    formService.listen(this.onSettingsChange);
    // The settings can have changed while it was not on the page.
    this.onSettingsChange();
  }

  disconnectedCallback() {
    formService.unlisten(this.onSettingsChange);
    this.close();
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

  componentDidRender() {
    const { popup } = this;
    const box = this.el.shadowRoot?.querySelector<HTMLElement>('.box');

    // Stencil calls this after the calendar inside has rendered too, so its size is known.
    if (this.isOpen && popup && box && !popup.matches(':popover-open')) {
      dropdownService.open(box, popup, () => this.close(), {
        // Not over the text while people type.
        canCover: this.shouldEnter,
      });

      if (this.shouldEnter) {
        this.enterCalendar();
      }
    }
  }

  formDisabledCallback(isDisabled: boolean) {
    this.isFieldsetDisabled = isDisabled;
  }

  formResetCallback() {
    this.value = this.startValue;
    // Also removes a text that is not a date, which the value doesn't know about.
    this.showValue();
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

  /** Shows a value from code in the order of the language. */
  @Watch('isRange')
  @Watch('locale')
  showValue() {
    // Frameworks can pass on a missing value.
    const given = this.value ?? '';
    const range = readRange(given, this.isRange);
    const value = range ? writeRange(range, this.isRange) : '';

    // Something else stays visible, so that people can correct it.
    this.showText(
      range ? dateTextService.write(this.format(), range, this.isRange) : given,
    );
    this.shownValue = value;
    this.committedValue = value;
    this.value = value;
  }

  @Watch('value')
  @Watch('text')
  @Watch('isRange')
  @Watch('min')
  @Watch('max')
  @Watch('disabledDates')
  @Watch('locale')
  @Watch('errorMessages')
  @Watch('isDisabled')
  @Watch('isReadonly')
  @Watch('isRequired')
  @Watch('isFieldsetDisabled')
  updateForm() {
    this.internals.setFormValue(isOff(this) ? null : this.value, this.value);
    setProblem(this, this.findProblem(), this.input);

    if (!this.canChange()) {
      this.close();
    }
  }

  @Listen('invalid')
  onInvalid(event: Event) {
    onInvalid(this, event);
  }

  @Listen('focusout')
  onLeave(event: FocusEvent) {
    if (isLeaving(this, event)) {
      this.close();
    }

    onLeave(this, event);
  }

  @Listen('pointerdown')
  onPointerDown(event: PointerEvent) {
    this.pointerType = event.pointerType;
  }

  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    // The calendar can have used the key already, to go back from the years to the days.
    if (event.key === 'Escape' && this.isOpen && !event.defaultPrevented) {
      // Otherwise a dialog around it closes too.
      event.preventDefault();
      this.close();
    }
  }

  componentWillRender() {
    updateTooltipIcon(this);
  }

  render() {
    const isFieldOff = isOff(this);

    return (
      <Host>
        <Field
          field={this}
          labelAttributes={{ htmlFor: 'control' }}
          hasProblem={hasErrors(this)}
          onLabelChange={() => (this.hasLabelContent = hasContent(this.el))}
        >
          {/* The browser sends a form on Enter, but only finds the one around it from here. */}
          <form class="form" noValidate onSubmit={event => this.onEnter(event)}>
            <input
              ref={input => (this.input = input)}
              id="control"
              part="control"
              class="control"
              type="text"
              role="combobox"
              aria-haspopup="dialog"
              aria-expanded={this.isOpen ? 'true' : 'false'}
              aria-controls="popup"
              inputMode="numeric"
              autocomplete="off"
              disabled={isFieldOff}
              readOnly={this.isReadonly}
              required={this.isRequired}
              // Keeps the name when a page hides the label with ::part(label).
              aria-label={this.label || undefined}
              aria-invalid={hasErrors(this) ? 'true' : undefined}
              aria-describedby="errors"
              placeholder={
                this.placeholder ??
                dateTextService.hint(this.format(), this.isRange)
              }
              value={this.text}
              onInput={event => this.onInput(event as InputEvent)}
              onClick={() => this.onInputClick()}
              onKeyDown={event => this.onInputKeyDown(event)}
              onKeyUp={event => this.onInputKeyUp(event)}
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

          {!this.isReadonly && (
            <button
              part="toggle"
              class="toggle"
              type="button"
              disabled={isFieldOff}
              aria-haspopup="dialog"
              aria-expanded={this.isOpen ? 'true' : 'false'}
              onClick={event => this.toggle(event.currentTarget as HTMLElement)}
            >
              <zwe-icon name="calendar" label={this.calendarLabel}></zwe-icon>
            </button>
          )}
        </Field>

        {/* Opened with `dropdownService`. */}
        <div
          ref={popup => (this.popup = popup)}
          id="popup"
          part="popup"
          class="popup"
          role="dialog"
          aria-label={this.calendarLabel}
          popover="manual"
          // Safari gives the focus to this instead of a button that people click, so that it stays inside.
          tabindex={-1}
        >
          {this.isOpen && (
            <zwe-calendar
              value={this.value}
              isRange={this.isRange}
              min={this.min}
              max={this.max}
              disabledDates={this.disabledDates}
              locale={findLocale(this.el, this.locale)}
              firstDayOfWeek={this.firstDayOfWeek}
              label={this.calendarLabel}
              hasTodayButton={this.hasTodayButton}
              todayLabel={this.todayLabel}
              previousLabel={this.previousLabel}
              nextLabel={this.nextLabel}
              monthLabel={this.monthLabel}
              yearLabel={this.yearLabel}
              onZweChoose={(event: CustomEvent<CalendarChangeDetail>) =>
                this.onChoose(event.detail.value)
              }
            ></zwe-calendar>
          )}
        </div>
      </Host>
    );
  }

  private format() {
    return dateTextService.formatOf(findLocale(this.el, this.locale));
  }

  private canChange() {
    return !isOff(this) && !this.isReadonly;
  }

  private findProblem(): FormErrorType | undefined {
    if (!this.canChange()) {
      return undefined;
    }

    const range = readRange(this.value, this.isRange);

    if (range) {
      return findRangeProblem(range, this);
    }

    if (this.text.trim()) {
      return 'date';
    }

    return this.isRequired ? 'required' : undefined;
  }

  private toggle(opener: HTMLElement) {
    if (this.isOpen) {
      this.close();
    } else {
      this.commit();
      this.open(opener, true);
    }
  }

  private open(opener: HTMLElement, shouldEnter: boolean) {
    if (!this.isOpen && this.canChange()) {
      this.opener = opener;
      this.shouldEnter = shouldEnter;
      this.isOpen = true;
    }
  }

  private enterCalendar() {
    this.popup
      ?.querySelector('zwe-calendar')
      ?.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]')
      ?.focus();
  }

  /** Opens the calendar for people who come to the text, but not when code moves the focus, such as to an error. */
  private openAtText() {
    if (this.input && !this.shouldStayClosedOnFocus) {
      this.open(this.input, false);
    }
  }

  /** Hides the calendar right away, so that a Tab key doesn't stop in it. */
  private close() {
    const { popup, opener } = this;

    if (!this.isOpen) {
      return;
    }

    this.isOpen = false;

    if (popup?.contains(this.el.shadowRoot?.activeElement ?? null)) {
      opener?.focus();
    }

    if (popup) {
      dropdownService.close(popup);
    }
  }

  private onInput(event: InputEvent) {
    const { input } = this;

    if (!input || event.isComposing) {
      return;
    }

    let text = input.value;
    const isAtEnd = input.selectionStart === text.length;

    if (event.inputType === 'insertText' && isAtEnd) {
      text = this.completeText(text, event.data ?? '');
    }

    this.showText(text);
    this.changeValue(this.read(text, false));
  }

  /** Adds the separator after a full number, and leaves out the one that people type after that by themselves. */
  private completeText(text: string, typed: string) {
    const format = this.format();
    const before = text.slice(0, text.length - typed.length);
    const digits = before.replace(/\D+$/, '');

    if (
      !/\d/.test(typed) &&
      before !== digits &&
      before ===
        digits + dateTextService.nextSeparator(format, digits, this.isRange)
    ) {
      return before;
    }

    return text + dateTextService.nextSeparator(format, text, this.isRange);
  }

  private onInputClick() {
    const { pointerType } = this;
    this.pointerType = '';

    // There is no pointer when code clicks.
    const isMouse = pointerType
      ? pointerType === 'mouse'
      : matchMedia('(hover: hover)').matches;

    // On touch screens, the keyboard opens already.
    if (isMouse) {
      this.openAtText();
    }
  }

  private onInputKeyUp(event: KeyboardEvent) {
    // The key went down in what had the focus before.
    if (event.key === 'Tab' && !event.altKey && !event.ctrlKey) {
      this.openAtText();
    }
  }

  private onInputKeyDown(event: KeyboardEvent) {
    // Otherwise the way to the next field goes through the whole calendar.
    if (event.key === 'Tab') {
      this.close();

      return;
    }

    if (
      event.key !== 'ArrowDown' ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      !this.input ||
      !this.canChange()
    ) {
      return;
    }

    event.preventDefault();

    if (this.isOpen) {
      this.enterCalendar();
    } else {
      this.toggle(this.input);
    }
  }

  private onBlur() {
    // Another window has the focus now. People can come back and go on, for example after copying something.
    if (this.el.shadowRoot?.activeElement !== this.input) {
      this.commit();
    }
  }

  private onEnter(event: Event) {
    event.preventDefault();
    this.close();
    this.commit();
    validationService.submit(this.internals.form);
  }

  private onChoose(value: string) {
    const range = readRange(value, this.isRange);

    if (range) {
      this.showText(dateTextService.write(this.format(), range, this.isRange));
      this.changeValue(value);
      this.commit();
    }

    this.close();
  }

  private clear() {
    this.showText('');
    this.changeValue('');
    this.commit();
    this.input?.focus();
  }

  private read(text: string, canBeShort: boolean) {
    const { isRange } = this;

    return (
      dateTextService.read(this.format(), text, { isRange, canBeShort }) ?? ''
    );
  }

  /** Finishes the text when people are done with it, and tells about the change. */
  private commit() {
    if (!this.canChange()) {
      return;
    }

    const value = this.read(this.text, true);
    const range = readRange(value, this.isRange);

    // Something that is not a date stays, so that people can correct it.
    this.showText(
      range
        ? dateTextService.write(this.format(), range, this.isRange)
        : this.text.trim(),
    );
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
