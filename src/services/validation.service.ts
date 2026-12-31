/** Input types where Enter doesn't send the form. */
const OTHER_INPUTS = new Set([
  ...['button', 'checkbox', 'color', 'file', 'hidden'],
  ...['image', 'radio', 'range', 'reset', 'submit'],
]);

const BUTTONS =
  'button, [role="button"], input:is([type="submit"], [type="button"], [type="image"])';

/** The buttons inside these don't send anything, such as the one that empties an input. */
const FIELDS =
  'zwe-input, zwe-select, zwe-multiselect, zwe-datepicker, zwe-calendar';

/** Our fields that people type a single line in. */
const TEXT_FIELDS = 'zwe-input, zwe-datepicker';

/** Knows when people send a form, and takes them to the first error. Only for form elements, not for apps. */
class ValidationService {
  private isListening = false;
  private isSending = false;
  private isPressed = false;
  /** What to do when the mouse button or the finger is up again. */
  private readonly waiting = new Set<() => void>();
  /** The forms whose first error gets the focus in a moment. */
  private readonly focusing = new Set<HTMLFormElement>();

  /**
   * Whether people are sending a form right now. The browser doesn't tell this apart from code that only asks
   * whether the form is valid, but it does check a form during the click on its button.
   */
  get isSubmitting(): boolean {
    return this.isSending;
  }

  /** Every form element calls this when it loads. Not done with the service, because that also happens on a server. */
  listen(): void {
    if (this.isListening) {
      return;
    }

    this.isListening = true;
    const options = { capture: true, passive: true };

    window.addEventListener('click', event => this.onClick(event), options);
    window.addEventListener(
      'pointerdown',
      () => (this.isPressed = true),
      options,
    );

    for (const type of ['pointerup', 'pointercancel']) {
      window.addEventListener(type, () => this.onRelease(), options);
    }
  }

  /** Calls back right away, or after the click that is going on. */
  afterPress(callback: () => void): void {
    if (this.isPressed) {
      this.waiting.add(callback);
    } else {
      callback();
    }
  }

  /**
   * Sends a form after Enter in a field, by the rules of the browser: with the first submit button,
   * or without one if the form has a single field to type in.
   */
  submit(form: HTMLFormElement | null): void {
    if (!form) {
      return;
    }

    const elements = Array.from(form.elements);

    const button = elements.find(
      (element): element is HTMLButtonElement | HTMLInputElement =>
        (element instanceof HTMLButtonElement ||
          element instanceof HTMLInputElement) &&
        element.type === 'submit',
    );

    if (button) {
      button.click();

      return;
    }

    const fields = elements.filter(
      element =>
        element.matches(TEXT_FIELDS) ||
        (element instanceof HTMLInputElement &&
          !OTHER_INPUTS.has(element.type)),
    );

    if (fields.length === 1) {
      this.startSending();
      form.requestSubmit();
    }
  }

  /** Takes people to the first error, once for all elements of a form. */
  focusFirstInvalid(form: HTMLFormElement | null): void {
    if (!form || this.focusing.has(form)) {
      return;
    }

    this.focusing.add(form);

    // After the browser, which goes to the first of its own fields, even if that is a later one.
    setTimeout(() => {
      this.focusing.delete(form);

      const first = Array.from(form.elements).find(
        element =>
          element.localName !== 'fieldset' && element.matches(':invalid'),
      );

      if (first?.localName.startsWith('zwe-')) {
        (first as HTMLElement).focus();
      }
    });
  }

  private onClick(event: MouseEvent) {
    const path = event
      .composedPath()
      .filter(target => target instanceof Element);

    if (
      path.some(element => element.matches(BUTTONS)) &&
      !path.some(element => element.matches(FIELDS))
    ) {
      this.startSending();
    }
  }

  private startSending() {
    this.isSending = true;
    setTimeout(() => (this.isSending = false));
  }

  private onRelease() {
    this.isPressed = false;

    // The click comes right after this.
    setTimeout(() => {
      const callbacks = [...this.waiting];
      this.waiting.clear();

      for (const callback of callbacks) {
        callback();
      }
    });
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const validationService = new ValidationService();
export type { ValidationService };
