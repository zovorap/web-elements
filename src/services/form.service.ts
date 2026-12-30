import { ERROR_MESSAGES } from '@constants/form.const';
import type { FieldVariant } from '@models/field.model';
import type { FormErrorMessages, FormSettings } from '@models/form.model';

/** The settings that all form elements share. */
class FormService {
  private messages: FormErrorMessages = { ...ERROR_MESSAGES };
  private variant: FieldVariant = 'outlined';
  private readonly listeners = new Set<() => void>();

  /** The texts for errors, by type. An element's own `errorMessages` win over them. */
  get errorMessages(): Readonly<FormErrorMessages> {
    return this.messages;
  }

  /** The look of fields. A field's own `variant` wins over it. */
  get fieldVariant(): FieldVariant {
    return this.variant;
  }

  /**
   * Sets the look of all fields, and the texts for errors, for example in another language.
   * What you leave out stays as it is. Call it when the app starts, because errors that people already see may not change.
   */
  configure({ errorMessages, fieldVariant }: FormSettings): void {
    const given = Object.entries(errorMessages ?? {}).filter(
      ([, text]) => text !== undefined,
    );

    this.messages = { ...this.messages, ...Object.fromEntries(given) };
    this.variant = fieldVariant ?? this.variant;

    for (const listener of this.listeners) {
      listener();
    }
  }

  /** @internal Calls back after every change. For the elements, which can be on the page before the app sets anything. */
  listen(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** @internal */
  unlisten(listener: () => void): void {
    this.listeners.delete(listener);
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const formService = new FormService();
export type { FormService };
