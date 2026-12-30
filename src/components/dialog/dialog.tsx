import {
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
import type {
  DialogBeforeCloseDetail,
  DialogButton,
  DialogCloseDetail,
  DialogCloseReason,
  DialogClosedBy,
} from '@models/dialog.model';
import { dialogLayerService } from '@services/dialog.service';
import { dialogDragService } from './dialog-drag.service';

const ACTIONS_SLOT = 'actions';

/** What has the focus, also inside other elements. Undefined if nothing has it. */
function focusedElement() {
  let focused = document.activeElement;

  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }

  return focused === document.body
    ? undefined
    : (focused as HTMLElement | null);
}

/**
 * A window on top of the page, for a question or a short task. The page behind it can't be used while it is open.
 * To ask something from code, use `dialogService`, which needs no tag in the page.
 *
 * Long content scrolls, while the heading and the buttons stay visible. With a mouse, people can drag the dialog by
 * its header.
 *
 * @slot - The content.
 * @slot actions - The buttons below the content.
 * @slot toast - Only for the messages of `toastService`, which move in here while the dialog is open.
 * @part backdrop - The layer over the page.
 * @part dialog - The box.
 * @part header - The line with the heading and the close button.
 * @part heading - The heading.
 * @part close - The close button.
 * @part content - The box around the content.
 * @part actions - The box around the buttons.
 */
@Component({ tag: 'zwe-dialog', styleUrl: 'dialog.scss', shadow: true })
export class ZweDialog {
  @Element() el!: HTMLElement;

  /** Whether the dialog is open. */
  @Prop({ reflect: true, mutable: true }) isOpen = false;

  /** Heading text. Screen readers announce it when the dialog opens, so always set it. */
  @Prop() heading = '';

  /**
   * How people can close it: with the close button, Escape or a click outside it (`any`), with only the first two
   * (`button`), or not at all (`none`). It can always be closed from code.
   */
  @Prop() closedBy: DialogClosedBy = 'button';

  /** What screen readers call the close button. */
  @Prop() closeLabel = 'Close';

  /**
   * Buttons without a tag in the `actions` slot.
   * @internal
   */
  @Prop() buttons: DialogButton[] = [];

  @State() hasActions = false;

  /** Whether the content is too long to fit. */
  @State() isScrollable = false;

  /**
   * Fires before a person closes the dialog with the close button, Escape or a click outside it. Call
   * `preventDefault()` to keep it open. It doesn't bubble.
   */
  @Event({ bubbles: false, cancelable: true, composed: false })
  zweBeforeClose!: EventEmitter<DialogBeforeCloseDetail>;

  /** Fires after the dialog closes, with the reason. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweClose!: EventEmitter<DialogCloseDetail>;

  private dialog?: HTMLDialogElement;
  private box?: HTMLElement;
  private content?: HTMLElement;
  private resizeObserver?: ResizeObserver;
  /** Whether it has opened, and `zweClose` did not fire yet. */
  private isShown = false;
  private reason: DialogCloseReason = 'code';
  private isPressedOutside = false;
  /** Where the focus was before it opened. */
  private focusOrigin?: HTMLElement | null;

  connectedCallback() {
    // A page can move an open dialog to another place.
    if (this.isShown) {
      this.enter();
    }
  }

  disconnectedCallback() {
    this.leave();

    // Not when the page only moves it.
    queueMicrotask(() => {
      if (!this.el.isConnected) {
        this.isOpen = false;
      }
    });
  }

  componentWillLoad() {
    this.updateActions();
  }

  componentDidLoad() {
    this.resizeObserver = new ResizeObserver(() => this.onResize());

    // The first one is as large as the screen.
    for (const each of [
      this.dialog,
      this.box,
      this.content,
      this.content?.firstElementChild,
    ]) {
      if (each) {
        this.resizeObserver.observe(each);
      }
    }

    this.onOpenChange();
  }

  @Watch('isOpen')
  onOpenChange() {
    // Without its content, there is nothing to show yet. `componentDidLoad` calls this again.
    if (!this.dialog || this.isOpen === this.isShown) {
      return;
    }

    this.isShown = this.isOpen;

    if (this.isOpen) {
      if (this.box) {
        dialogDragService.reset(this.box);
      }

      this.enter();
    } else {
      this.leave();
      const { reason } = this;
      this.reason = 'code';
      this.zweClose.emit({ reason });
    }
  }

  @Listen('submit')
  onSubmit(event: SubmitEvent) {
    const form = event.target as HTMLFormElement;
    const method =
      event.submitter?.getAttribute('formmethod') ??
      form.getAttribute('method');

    // A form of a dialog inside this one.
    const isOwn = form.closest(this.el.localName) === this.el;

    if (!isOwn || method?.toLowerCase() !== 'dialog') {
      return;
    }

    // The browser only does this for its own `dialog` tag. A framework can still stop the event after this listener.
    setTimeout(() => {
      if (!event.defaultPrevented) {
        this.close('submit');
      }
    });
  }

  render() {
    const isClosable = this.closedBy !== 'none';

    return (
      <Host>
        <dialog
          ref={dialog => (this.dialog = dialog)}
          part="backdrop"
          class="backdrop"
          aria-labelledby={this.heading ? 'heading' : undefined}
          // For the back button of a phone. The types don't know the attribute yet.
          {...{ closedby: isClosable ? 'closerequest' : 'none' }}
          onCancel={event => this.onCancel(event)}
          onClose={() => this.onNativeClose()}
          onPointerDown={event => {
            this.isPressedOutside = event.target === this.dialog;
          }}
          onClick={event => this.onClick(event)}
        >
          <div ref={box => (this.box = box)} part="dialog" class="box">
            {(this.heading || isClosable) && (
              // biome-ignore lint/a11y/noStaticElementInteractions: moving the dialog is only an extra for the mouse
              <div
                part="header"
                class="header"
                onPointerDown={event =>
                  this.box && dialogDragService.start(event, this.box)
                }
                // Keeps the focus where it is, and doesn't select the heading.
                onMouseDown={event => event.preventDefault()}
              >
                <h2 id="heading" part="heading" class="heading">
                  {this.heading}
                </h2>

                {isClosable && (
                  <button
                    part="close"
                    class="zwe-button --text --small close"
                    type="button"
                    aria-label={this.closeLabel}
                    onClick={() => this.requestClose('button')}
                  >
                    <zwe-icon name="x"></zwe-icon>
                  </button>
                )}
              </div>
            )}

            <div
              ref={content => (this.content = content)}
              part="content"
              class={{ content: true, '--scrollable': this.isScrollable }}
              // The browser would start at the close button, which is rarely what people want to do first.
              autofocus
              // When it scrolls, the Tab key also stops here, for the arrow keys.
              tabindex={this.isScrollable ? 0 : -1}
            >
              <div class="inner">
                <slot></slot>
              </div>
            </div>

            <div
              part="actions"
              class={{
                actions: true,
                '--empty': !this.hasActions && !this.buttons.length,
              }}
            >
              <slot
                name={ACTIONS_SLOT}
                onSlotchange={() => this.updateActions()}
              >
                {this.buttons.map(({ label, variant, onClick }) => (
                  <button
                    class={`zwe-button --${variant}`}
                    type="button"
                    onClick={onClick}
                  >
                    {label}
                  </button>
                ))}
              </slot>
            </div>
          </div>

          <slot name="toast"></slot>
        </dialog>
      </Host>
    );
  }

  private enter() {
    if (!this.dialog || !this.el.isConnected) {
      return;
    }

    this.focusOrigin = focusedElement() ?? this.focusOrigin;
    this.dialog.style.inlineSize = '';
    this.dialog.showModal();
    this.focusStart();
    dialogLayerService.open(this.el, () => this.onEscape());
  }

  /** Hides it, and gives the focus back to where it was. */
  private leave() {
    if (this.dialog?.open) {
      // The scrollbar of the page comes back, and would push the box aside while it fades out.
      this.dialog.style.inlineSize = `${this.dialog.offsetWidth}px`;
      // First, because a toast that had the focus has to be back in the page by then.
      dialogLayerService.close(this.el);
      this.dialog.close();

      // The browser does this itself, but not for a dialog that is taken off the page.
      if (!this.el.isConnected) {
        this.focusOrigin?.focus({ preventScroll: true });
      }
    }
  }

  /** Moves the focus from the content to what should have it at the start, if there is something. */
  private focusStart() {
    const wanted = [
      ...this.el.querySelectorAll<HTMLElement>('[autofocus]'),
    ].find(each => each.closest(this.el.localName) === this.el);

    // Only finds the ones from `buttons`.
    const primary = this.dialog?.querySelector<HTMLElement>(
      '.actions .--primary',
    );

    (wanted ?? primary)?.focus();
  }

  private close(reason: DialogCloseReason) {
    if (this.isOpen) {
      this.reason = reason;
      this.isOpen = false;
    }
  }

  private requestClose(reason: DialogBeforeCloseDetail['reason']) {
    if (!this.zweBeforeClose.emit({ reason }).defaultPrevented) {
      this.close(reason);
    }
  }

  private onEscape() {
    if (this.closedBy !== 'none') {
      this.requestClose('escape');
    }
  }

  /** The back button of a phone. Escape never gets here, because `dialogLayerService` handles it. */
  private onCancel(event: Event) {
    // A file input has an event with the same name.
    if (event.target === this.dialog) {
      event.preventDefault();
      this.onEscape();
    }
  }

  /** The browser can close it anyway, when people go back twice. */
  private onNativeClose() {
    if (!this.dialog?.open) {
      this.close('escape');
    }
  }

  private onClick(event: MouseEvent) {
    // Not when people select text and let go of the mouse outside.
    if (
      this.closedBy === 'any' &&
      this.isPressedOutside &&
      event.target === this.dialog
    ) {
      this.requestClose('outside');
    }
  }

  private updateActions() {
    this.hasActions = !!this.el.querySelector(
      `:scope > [slot="${ACTIONS_SLOT}"]`,
    );
  }

  private onResize() {
    const { box, content } = this;

    if (box) {
      dialogDragService.keepInView(box);
    }

    this.isScrollable =
      !!content && content.scrollHeight > content.clientHeight;
  }
}
