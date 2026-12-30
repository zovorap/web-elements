import type {
  DialogConfirmOptions,
  DialogOptions,
  DialogSettings,
} from '@models/dialog.model';
import { addHtmlStyles, createHtml } from '@utils/html';

const TAG = 'zwe-dialog';
const CONFIRMED = 'confirmed';

const DEFAULTS = {
  confirmLabel: 'OK',
  cancelLabel: 'Cancel',
  closeLabel: 'Close',
};

/**
 * Asks a question in a dialog from anywhere, without a tag in the page.
 *
 * Each dialog is an element that the service adds to the page, and removes when it is closed. It never uses a
 * `<zwe-dialog>` of the page itself.
 */
class DialogService {
  private settings: DialogSettings & typeof DEFAULTS = DEFAULTS;
  /** The open dialogs, each with a function that says that it is closed. */
  private readonly dialogs = new Map<HTMLZweDialogElement, () => void>();

  /**
   * Sets the defaults for all dialogs of this service, such as the texts of the buttons. Settings that you leave out
   * stay as they are. Usually called once, when the app starts. It doesn't change a dialog that is already open.
   */
  configure(settings: DialogSettings): void {
    const given = Object.entries(settings).filter(
      ([, value]) => value !== undefined,
    );

    this.settings = { ...this.settings, ...Object.fromEntries(given) };
  }

  /**
   * Shows a dialog. Returns the `value` of the button that a person chooses, or `undefined` if the dialog closes in
   * another way, such as with Escape.
   */
  async show(options: DialogOptions): Promise<string | undefined> {
    const {
      title,
      actions = [
        {
          label: this.settings.confirmLabel,
          value: CONFIRMED,
          variant: 'primary',
        },
      ],
    } = options;

    let answer: string | undefined;
    const dialog = document.createElement(TAG);

    dialog.classList.add(
      ...(this.settings.class?.split(/\s+/).filter(Boolean) ?? []),
    );

    // Also works before the element has loaded.
    Object.assign(dialog, {
      heading: title,
      closeLabel: this.settings.closeLabel,
      buttons: actions.map(({ label, value, variant = 'secondary' }) => ({
        label,
        variant,
        onClick: () => {
          answer = value;
          dialog.isOpen = false;
        },
      })),
      isOpen: true,
    });

    const closed = new Promise<void>(resolve => {
      dialog.addEventListener('zweClose', () => resolve(), { once: true });
      this.dialogs.set(dialog, resolve);
    });

    this.addContent(dialog, options);
    document.body.append(dialog);
    addHtmlStyles(dialog);

    await closed;
    this.dialogs.delete(dialog);
    this.removeLater(dialog);

    return answer;
  }

  /** Asks a question with two buttons. Returns `true` only if a person chooses the one that says yes. */
  async confirm(options: DialogConfirmOptions): Promise<boolean> {
    const {
      confirmLabel = this.settings.confirmLabel,
      cancelLabel = this.settings.cancelLabel,
      variant = 'primary',
      ...content
    } = options;

    const answer = await this.show({
      ...content,
      actions: [
        { label: cancelLabel, value: '', variant: 'text' },
        { label: confirmLabel, value: CONFIRMED, variant },
      ],
    });

    return answer === CONFIRMED;
  }

  /** Closes all dialogs of this service, for example when the app goes to another page. Nothing is chosen then. */
  close(): void {
    for (const [dialog, resolve] of this.dialogs) {
      dialog.isOpen = false;
      // There is no event from a dialog that has not loaded yet.
      resolve();
    }
  }

  private addContent(dialog: HTMLElement, { text, html }: DialogOptions) {
    if (html) {
      const content = createHtml(html, '');
      // Whatever its classes do, nothing in it can show outside this box.
      content.style.contain = 'layout paint';
      dialog.append(content);
    } else if (text) {
      dialog.append(text);
    }
  }

  /** Takes the element off the page when it has faded out. */
  private async removeLater(dialog: HTMLElement) {
    const box = dialog.shadowRoot?.querySelector('dialog');
    const animations = box?.getAnimations() ?? [];
    await Promise.allSettled(animations.map(({ finished }) => finished));
    dialog.remove();
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const dialogService = new DialogService();
export type { DialogService };

type OpenDialog = { element: HTMLElement; onEscape: () => void };

/**
 * Knows which dialogs are open, and keeps the page behind them still. Only for the elements and services, not for apps.
 *
 * While a dialog is open, the browser blocks everything outside it. So what has to work above it, such as a toast,
 * has to be inside the top one.
 */
class DialogLayerService {
  /** The last one is on top. */
  private dialogs: OpenDialog[] = [];
  private readonly listeners = new Set<() => void>();
  /** Brings back how the page scrolled before the first dialog. */
  private unlock?: () => void;
  private readonly onKeyDown = (event: KeyboardEvent) => this.escape(event);

  /** The `zwe-dialog` that is above all others. */
  get top(): HTMLElement | undefined {
    return this.dialogs.at(-1)?.element;
  }

  /** Adds a dialog that opened. `onEscape` is called when people press Escape while it is on top. */
  open(element: HTMLElement, onEscape: () => void): void {
    if (!this.dialogs.length) {
      this.unlock = this.lockPage();
      window.addEventListener('keydown', this.onKeyDown);
    }

    this.dialogs.push({ element, onEscape });
    this.notify();
  }

  close(element: HTMLElement): void {
    this.dialogs = this.dialogs.filter(dialog => dialog.element !== element);

    if (!this.dialogs.length) {
      window.removeEventListener('keydown', this.onKeyDown);
      this.unlock?.();
      this.unlock = undefined;
    }

    this.notify();
  }

  /** Calls the function each time that another dialog is on top, or none anymore. */
  subscribe(listener: () => void): void {
    this.listeners.add(listener);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }

  /**
   * The browser has its own handling of Escape, but there an app can't always stop it: Chrome closes a dialog anyway
   * when people press it twice.
   */
  private escape(event: KeyboardEvent) {
    // Something inside, such as an open menu, can have used the key already.
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
      return;
    }

    event.preventDefault();

    // Holding the key must not close several dialogs.
    if (!event.repeat) {
      this.dialogs.at(-1)?.onEscape();
    }
  }

  /**
   * Stops the page from scrolling, and keeps the room of its scrollbar, so that the content doesn't move.
   * Not with `scrollbar-gutter`, because nothing can cover that room: it would stay a bright line next to the dialog.
   */
  private lockPage() {
    const { documentElement: root, body } = document;
    const rootStyle = getComputedStyle(root);

    // The browser takes the scrolling of the page from the body if the root has no `overflow` of its own.
    const isBodyScrolling =
      rootStyle.overflowY === 'visible' &&
      getComputedStyle(body).overflowY !== 'visible';

    const scroller = isBodyScrolling ? body : root;
    const { overflow } = scroller.style;
    const { paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;

    // With another value, the page keeps the room itself.
    if (scrollbar > 0 && (rootStyle.scrollbarGutter ?? 'auto') === 'auto') {
      const padding = Number.parseFloat(rootStyle.paddingRight) || 0;
      root.style.paddingRight = `${padding + scrollbar}px`;
    }

    scroller.style.overflow = 'hidden';

    return () => {
      scroller.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }
}

/** The only instance, for the elements and services. The package doesn't export it. */
export const dialogLayerService = new DialogLayerService();
export type { DialogLayerService };
