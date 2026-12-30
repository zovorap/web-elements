import type { ToastOptions, ToastSettings } from '@models/toast.model';

const TAG = 'zwe-toast';
/** Screen readers miss a message that arrives together with the area it is in, so the first one waits a moment. */
const FIRST_DELAY = 100;

const classesOf = (settings: ToastSettings) =>
  settings.class?.split(/\s+/).filter(Boolean) ?? [];

/**
 * Shows and closes toasts from anywhere, without a tag in the page.
 *
 * All messages are in one element that the service adds to the page. It never uses a `<zwe-toast>` of the page itself.
 */
class ToastService {
  private settings: ToastSettings = {};
  private element?: HTMLZweToastElement;
  /** When the element is ready for a message. */
  private ready?: Promise<void>;

  /**
   * Sets the defaults for all messages, such as their position. Settings that you leave out stay as they are.
   * Usually called once, when the app starts. Later calls also change the labels and the style of open messages.
   */
  configure(settings: ToastSettings): void {
    const previous = this.settings;
    const given = Object.entries(settings).filter(
      ([, value]) => value !== undefined,
    );

    this.settings = { ...previous, ...Object.fromEntries(given) };

    // Without an element, this doesn't touch the page, so it also works on a server.
    if (this.element) {
      this.element.classList.remove(...classesOf(previous));
      this.applySettings(this.element);
    }
  }

  /** Shows a toast. Returns its id, for `close`. */
  async show(options: ToastOptions): Promise<string> {
    // Has to come before the first wait, so that several calls in a row share one element.
    const toast = this.getElement();

    await Promise.all([customElements.whenDefined(TAG), this.ready]);

    return toast.show(options);
  }

  /** Closes the toast with this id, or all toasts that `show` made. */
  async close(id?: string): Promise<void> {
    await customElements.whenDefined(TAG);
    await this.element?.close(id);
  }

  private getElement() {
    // A page can remove it, for example when it replaces everything in the body.
    if (!this.element?.isConnected) {
      this.element = document.createElement(TAG);
      this.applySettings(this.element);
      this.ready = new Promise(resolve => setTimeout(resolve, FIRST_DELAY));
      document.body.append(this.element);
    }

    return this.element;
  }

  private applySettings(toast: HTMLElement) {
    const { position, label, closeLabel } = this.settings;
    // Attributes also work before the element has loaded.
    const attributes = { position, label, 'close-label': closeLabel };

    for (const [name, value] of Object.entries(attributes)) {
      if (value !== undefined) {
        toast.setAttribute(name, value);
      }
    }

    // Keeps the class that Stencil adds.
    toast.classList.add(...classesOf(this.settings));
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const toastService = new ToastService();
export type { ToastService };
