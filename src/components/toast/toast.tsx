import {
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Method,
  Prop,
  State,
  h,
} from '@stencil/core';
import { MESSAGE_ICONS } from '@constants/message.const';
import type {
  ToastAction,
  ToastCloseDetail,
  ToastCloseReason,
  ToastOptions,
  ToastPosition,
} from '@models/toast.model';
import { addHtmlStyles, createHtml } from '@utils/html';
import { toastLayoutService } from './toast-layout.service';

type Toast = ToastOptions &
  Required<Pick<ToastOptions, 'type' | 'duration' | 'position'>> & {
    id: string;
  };

/** In the order of the Tab key. */
const POSITIONS: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

/** How long a message stays when it only has to be read. */
const DURATION = 5000;

/** Counts for all elements together, so that an id is never used twice on a page. */
let lastId = 0;

/**
 * Short messages in a corner of the screen, on top of everything else. `toastService` adds this element to the
 * page by itself, so most pages don't need the tag. A tag on the page only shows what its own `show` method gets.
 *
 * A bar shows how much time is left, if the message closes by itself. The countdown of all messages waits while
 * the pointer or the keyboard focus is on one of them.
 *
 * With several of these elements on a page, their messages make room for each other.
 *
 * @part toast - The box of a message.
 * @part icon - The icon of its type.
 * @part title - The title.
 * @part text - The text below the title, from `text` or `html`.
 * @part action - A button from `actions`.
 * @part close - The close button.
 * @part progress - The bar that shows how much time is left.
 */
@Component({ tag: 'zwe-toast', styleUrl: 'toast.scss', shadow: true })
export class ZweToast {
  @Element() el!: HTMLElement;

  /**
   * The edge or corner of the screen for messages that don't set their own. On a narrow screen they take the full
   * width.
   */
  @Prop({ reflect: true }) position: ToastPosition = 'top-right';

  /** What screen readers call the area with the messages. */
  @Prop() label = 'Notifications';

  /** What screen readers call the close button. */
  @Prop() closeLabel = 'Close';

  @State() toasts: Toast[] = [];

  /** Fires when a message closes, with its id and the reason. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweClose!: EventEmitter<ToastCloseDetail>;

  /** The message that was just added and has to be scrolled to. */
  private newId?: string;
  private isHovered = false;
  private isFocused = false;
  /** Where the keyboard focus was before it came to a message. */
  private focusOrigin: HTMLElement | null = null;
  private readonly countdowns = new Map<string, Animation>();
  private readonly closing = new Set<string>();
  /** What the `html` of a message became, by the id of the message. */
  private readonly contents = new Map<string, HTMLElement>();

  connectedCallback() {
    toastLayoutService.connect(this.el, () => this.updateCountdowns());
    // Nothing to do yet the first time. This is for an element that moves, for example into a dialog.
    this.arrange();

    if (this.contents.size) {
      addHtmlStyles(this.el);
    }
  }

  disconnectedCallback() {
    this.isHovered = false;
    this.isFocused = false;
    toastLayoutService.disconnect(this.el);
  }

  componentDidRender() {
    this.arrange();

    for (const toast of this.toasts) {
      this.startCountdown(toast);
    }

    if (this.newId) {
      // Only does something when there are more messages than fit on the screen.
      this.find(this.newId)?.scrollIntoView({ block: 'nearest' });
      this.newId = undefined;
    }
  }

  /** Shows a message. Returns its id, for the `close` method. */
  @Method()
  async show(options: ToastOptions): Promise<string> {
    const { type = 'info', actions } = options;
    const id = `toast-${++lastId}`;
    // People need time to choose an action or to solve an error, so these stay.
    const shouldStay = type === 'error' || !!actions?.length;
    const duration = options.duration ?? (shouldStay ? 0 : DURATION);

    if (options.html) {
      const content = createHtml(options.html, id);
      this.contents.set(id, content);
      addHtmlStyles(this.el);
      this.el.append(content);
    }

    // Stays the same when the property changes, because moving a message would start its time bar again.
    const position = options.position ?? this.position;

    this.toasts = [
      ...this.toasts,
      { ...options, id, type, duration, position },
    ];

    this.newId = id;

    return id;
  }

  /** Closes the message with this id, or all messages without one. */
  @Method()
  async close(id?: string): Promise<void> {
    const ids = id === undefined ? this.toasts.map(toast => toast.id) : [id];

    await Promise.all(ids.map(each => this.dismiss(each, 'code')));
  }

  render() {
    return (
      <Host>
        <section
          class="region"
          // Always there, because screen readers only announce what is added to an existing live region.
          aria-live="polite"
          aria-label={this.label}
          onPointerEnter={() => this.setHovered(true)}
          onPointerLeave={() => this.setHovered(false)}
          onFocusin={event => this.onFocusIn(event)}
          onFocusout={() => this.setFocused(false)}
          onKeyDown={event => this.onKeyDown(event)}
        >
          {POSITIONS.map(position => this.renderList(position))}
        </section>
      </Host>
    );
  }

  private renderList(position: ToastPosition) {
    const toasts = this.toasts.filter(toast => toast.position === position);
    const [edge, side] = position.split('-');

    return (
      toasts.length > 0 && (
        <div key={position} class={`list --${edge} --${side}`}>
          {toasts.map(toast => this.renderToast(toast))}
        </div>
      )
    );
  }

  private renderToast(toast: Toast) {
    return (
      <div
        key={toast.id}
        id={toast.id}
        part="toast"
        class={`toast --${toast.type}`}
        // Errors interrupt what a screen reader is saying, the other types wait.
        role={toast.type === 'error' ? 'alert' : undefined}
      >
        <zwe-icon
          part="icon"
          class="icon"
          name={MESSAGE_ICONS[toast.type]}
        ></zwe-icon>

        <div class="content">
          <div part="title" class="title">
            {toast.title}
          </div>

          {this.renderText(toast)}

          {!!toast.actions?.length && (
            <div class="actions">
              {toast.actions.map(action => (
                <button
                  part="action"
                  class="zwe-button --secondary --small"
                  type="button"
                  onClick={() => this.runAction(toast, action)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          part="close"
          class="zwe-button --text --small close"
          type="button"
          aria-label={this.closeLabel}
          onClick={() => this.dismiss(toast.id, 'button')}
        >
          <zwe-icon name="x"></zwe-icon>
        </button>

        {toast.duration > 0 && (
          <div part="progress" class="progress" aria-hidden="true"></div>
        )}
      </div>
    );
  }

  private renderText({ id, text, html }: Toast) {
    if (html) {
      return (
        <div part="text" class="text --html">
          <slot name={id}></slot>
        </div>
      );
    }

    return (
      text && (
        <div part="text" class="text">
          {text}
        </div>
      )
    );
  }

  private arrange() {
    const lists = this.el.shadowRoot?.querySelectorAll<HTMLElement>('.list');

    toastLayoutService.arrange(lists);
  }

  /** The bar is the clock, so what people see is always the time that is really left. */
  private startCountdown({ id, duration }: Toast) {
    const bar = this.find(id)?.querySelector('.progress');

    if (!bar || this.countdowns.has(id)) {
      return;
    }

    const hasLessMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const countdown = bar.animate([{ inlineSize: '100%' }, { inlineSize: 0 }], {
      duration,
      // Without smooth motion, the bar gets shorter in ten steps.
      easing: hasLessMotion.matches ? 'steps(10)' : 'linear',
      fill: 'forwards',
    });

    countdown.onfinish = () => this.dismiss(id, 'timeout');
    this.countdowns.set(id, countdown);
    this.updateCountdowns();
  }

  private updateCountdowns() {
    const isPaused = toastLayoutService.isWaiting;

    for (const [id, countdown] of this.countdowns) {
      if (isPaused || this.closing.has(id)) {
        countdown.pause();
      } else if (countdown.playState === 'paused') {
        countdown.play();
      }
    }
  }

  private runAction(toast: Toast, { action, shouldKeepOpen }: ToastAction) {
    // A second click while the message fades out must not run it again.
    if (this.closing.has(toast.id)) {
      return;
    }

    action();

    if (!shouldKeepOpen) {
      this.dismiss(toast.id, 'action');
    }
  }

  private async dismiss(id: string, reason: ToastCloseReason) {
    const isOpen = this.toasts.some(toast => toast.id === id);

    if (!isOpen || this.closing.has(id)) {
      return;
    }

    this.closing.add(id);
    this.updateCountdowns();
    this.zweClose.emit({ id, reason });

    // Not there yet if the message closes right after `show`.
    const box = this.find(id);

    if (box) {
      const seconds = Number.parseFloat(
        getComputedStyle(box).animationDuration,
      );

      await box.animate([{ opacity: 0 }], {
        duration: (seconds || 0) * 1000,
        fill: 'forwards',
      }).finished;

      this.moveFocusFrom(box);
    }

    this.contents.get(id)?.remove();
    this.contents.delete(id);
    this.countdowns.get(id)?.cancel();
    this.countdowns.delete(id);
    this.closing.delete(id);
    this.toasts = this.toasts.filter(toast => toast.id !== id);
  }

  /** Keeps keyboard users in place when the message with the focus goes away. */
  private moveFocusFrom(box: HTMLElement) {
    const content = this.contents.get(box.id);
    // A link in the content is part of the page, and everything else is in the shadow DOM.
    const focused =
      box.querySelector<HTMLElement>(':focus') ??
      content?.querySelector<HTMLElement>(':focus');

    if (!focused) {
      return;
    }

    const next = box.nextElementSibling ?? box.previousElementSibling;
    const target =
      next?.querySelector<HTMLElement>('.close') ?? this.focusOrigin;

    if (target?.isConnected) {
      target.focus();
    } else {
      // Not every browser tells that the focus is gone when its element is removed.
      focused.blur();
    }
  }

  private find(id: string) {
    return this.el.shadowRoot?.getElementById(id) ?? null;
  }

  private setHovered(isHovered: boolean) {
    this.isHovered = isHovered;
    this.updateWaiting();
  }

  private setFocused(isFocused: boolean) {
    this.isFocused = isFocused;
    this.updateWaiting();
  }

  private updateWaiting() {
    toastLayoutService.setWaiting(this.el, this.isHovered || this.isFocused);
  }

  private onFocusIn({ target, relatedTarget }: FocusEvent) {
    const origin = relatedTarget as HTMLElement | null;

    if (!this.el.shadowRoot?.contains(origin) && !this.el.contains(origin)) {
      this.focusOrigin = origin;
    }

    // A click with the mouse also leaves the focus on a button, but that must not stop the countdown for good.
    this.setFocused((target as HTMLElement).matches(':focus-visible'));
  }

  private onKeyDown(event: KeyboardEvent) {
    const path = event.composedPath();
    const toast = this.toasts.find(({ id }) => {
      const box = this.find(id);

      return box && path.includes(box);
    });

    if (toast && event.key === 'Escape') {
      // Leaves a dialog around it open.
      event.preventDefault();
      event.stopPropagation();
      this.dismiss(toast.id, 'button');
    }
  }
}
