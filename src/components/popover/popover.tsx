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
  PopoverBeforeCloseDetail,
  PopoverCloseDetail,
  PopoverCloseReason,
  PopoverClosedBy,
  PopoverPlacement,
} from '@models/popover.model';
import { popoverService } from '@services/popover.service';
import { findAutofocus, onDialogSubmit } from '@utils/layer';
import { popoverTriggerService } from './popover-trigger.service';

/**
 * A box with any content, such as a few fields or a longer explanation. It opens next to a button when people click
 * that. The rest of the page still works while it is open. For a short text on hover, use `zwe-tooltip`.
 *
 * Long content scrolls, while the heading stays visible.
 *
 * @slot trigger - The one element that opens it, usually a button. An icon or a text also works.
 * @slot - The content.
 * @part popover - The box.
 * @part header - The line with the heading and the close button.
 * @part heading - The heading.
 * @part close - The close button.
 * @part content - The box around the content.
 */
@Component({ tag: 'zwe-popover', styleUrl: 'popover.scss', shadow: true })
export class ZwePopover {
  @Element() el!: HTMLElement;

  /** Whether the popover is open. A click on the element in the `trigger` slot changes it. */
  @Prop({ reflect: true, mutable: true }) isOpen = false;

  /** Heading text. Screen readers announce it when the popover opens. Without it, they use the text of the trigger. */
  @Prop() heading = '';

  /**
   * How people can close it: with the close button, Escape, or a click or the Tab key that goes somewhere else on the
   * page (`any`), with only the first two (`button`), or with none of them (`none`). A click on the trigger always
   * closes it.
   */
  @Prop() closedBy: PopoverClosedBy = 'any';

  /** What screen readers call the close button. */
  @Prop() closeLabel = 'Close';

  /**
   * Where it shows: `top`, `bottom`, `start` or `end`, in the middle of that side. To line up the edges instead, add
   * the edge: `top-start`, `top-end`, `bottom-start`, `bottom-end`, `start-top`, `start-bottom`, `end-top` or
   * `end-bottom`. It moves to another side when there is no room.
   */
  @Prop() placement: PopoverPlacement = 'bottom';

  /**
   * How many pixels there are between the trigger and the popover. With a negative number, the popover overlaps the
   * trigger, but only on the side of `placement`. If it moves to another side, the default distance is used instead.
   */
  @Prop() distance = 6;

  /** Whether the keyboard can only reach the trigger because of the popover. */
  @State() isMadeReachable = false;

  /** What the trigger is called, for a popover without a heading. */
  @State() triggerName = '';

  /** Whether the content is too long to fit. */
  @State() isScrollable = false;

  /** Fires after the popover opens. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweOpen!: EventEmitter<void>;

  /**
   * Fires before a person closes the popover with the trigger, the close button, Escape, or a click or the Tab key
   * that goes outside it. Call `preventDefault()` to keep it open. It doesn't bubble.
   */
  @Event({ bubbles: false, cancelable: true, composed: false })
  zweBeforeClose!: EventEmitter<PopoverBeforeCloseDetail>;

  /** Fires after the popover closes, with the reason. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweClose!: EventEmitter<PopoverCloseDetail>;

  private triggerSlot?: HTMLSlotElement;
  private box?: HTMLElement;
  private content?: HTMLElement;
  /** What people click to open it. */
  private trigger?: HTMLElement;
  private resizeObserver?: ResizeObserver;
  /** Whether it has opened, and `zweClose` did not fire yet. */
  private isShown = false;
  /** Whether a click on the trigger opens it now, and not code. */
  private isOpenedByPerson = false;
  private reason: PopoverCloseReason = 'code';

  connectedCallback() {
    // Only after it was moved. The first time, there is no slot yet.
    this.updateTrigger();

    if (this.isShown) {
      this.enter();
    }
  }

  disconnectedCallback() {
    popoverService.close(this.el);
    this.releaseTrigger();

    // Not when the page only moves it.
    queueMicrotask(() => {
      if (!this.el.isConnected) {
        this.isOpen = false;
      }
    });
  }

  componentDidLoad() {
    // In the next frame, because this can change the size again.
    this.resizeObserver = new ResizeObserver(() =>
      requestAnimationFrame(() => this.onResize()),
    );

    for (const each of [
      this.box,
      this.content,
      this.content?.firstElementChild,
    ]) {
      if (each) {
        this.resizeObserver.observe(each);
      }
    }

    this.updateTrigger();
    this.onOpenChange();
  }

  @Watch('isOpen')
  onOpenChange() {
    // Without its content or trigger, there is nothing to show yet. This is called again when they are there.
    const canChange = !this.isOpen || (!!this.box && !!this.trigger);

    if (!canChange || this.isOpen === this.isShown) {
      return;
    }

    this.isShown = this.isOpen;

    if (this.isOpen) {
      this.enter();
      this.focusStart();
      this.zweOpen.emit();
    } else {
      this.leave();
      const { reason } = this;
      this.reason = 'code';
      this.zweClose.emit({ reason });
    }

    popoverTriggerService.setExpanded(this.trigger, this.isOpen);
  }

  @Watch('placement')
  @Watch('distance')
  @Watch('closedBy')
  onPlaceChange() {
    const { placement, distance, closedBy } = this;
    popoverService.update(this.el, { placement, distance, closedBy });
  }

  @Listen('focusout')
  onFocusOut({ relatedTarget }: FocusEvent) {
    if (
      this.isShown &&
      this.closedBy === 'any' &&
      popoverService.isTabbing &&
      relatedTarget instanceof Node &&
      !this.el.contains(relatedTarget) &&
      !popoverService.isInside(this.el, [relatedTarget])
    ) {
      this.requestClose('outside');
    }
  }

  @Listen('submit')
  onSubmit(event: SubmitEvent) {
    onDialogSubmit(event, this.el, () => this.close('submit'));
  }

  render() {
    const isClosable = this.closedBy !== 'none';

    return (
      <Host>
        <slot
          name="trigger"
          // The types don't know that a slot can have these.
          {...{
            class: { '--made-reachable': this.isMadeReachable },
            onClick: (event: MouseEvent) => this.onTriggerClick(event),
            onKeyDown: (event: KeyboardEvent) => this.onTriggerKeyDown(event),
          }}
          ref={slot => (this.triggerSlot = slot as HTMLSlotElement)}
          onSlotchange={() => this.updateTrigger()}
        ></slot>

        {/* Opened with `popoverService`. */}
        <div
          ref={box => (this.box = box)}
          part="popover"
          class={{ box: true, '--without-heading': !this.heading }}
          role="dialog"
          aria-labelledby={this.heading ? 'heading' : undefined}
          aria-label={this.heading ? undefined : this.triggerName || undefined}
          popover="manual"
        >
          {(this.heading || isClosable) && (
            <div part="header" class="header">
              {this.heading && (
                <h2 id="heading" part="heading" class="heading">
                  {this.heading}
                </h2>
              )}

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
            // When it scrolls, the Tab key also stops here, for the arrow keys.
            tabindex={this.isScrollable ? 0 : -1}
          >
            <div class="inner">
              <slot></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }

  private updateTrigger() {
    const trigger = popoverTriggerService.find(this.triggerSlot);

    if (trigger !== this.trigger) {
      this.releaseTrigger();
      this.trigger = trigger;
    }

    if (trigger) {
      this.isMadeReachable = popoverTriggerService.add(trigger, this.isShown);
      this.triggerName = popoverTriggerService.nameOf(trigger);
      popoverService.update(this.el, { trigger });
      this.onOpenChange();
    } else if (this.isShown) {
      this.isOpen = false;
    }
  }

  private releaseTrigger() {
    if (this.trigger) {
      popoverTriggerService.remove(this.trigger);
      this.trigger = undefined;
    }
  }

  private onTriggerClick(event: MouseEvent) {
    // Not a click on a link in a tooltip around the trigger.
    if (!this.trigger || !event.composedPath().includes(this.trigger)) {
      return;
    }

    // A label around an icon would move the focus to its field, or check its checkbox.
    if (this.isMadeReachable) {
      event.preventDefault();
    }

    this.toggle();
  }

  private onTriggerKeyDown(event: KeyboardEvent) {
    // The browser does this for a button, but not for an icon or a text.
    if (
      !this.isMadeReachable ||
      event.target !== this.trigger ||
      !['Enter', ' '].includes(event.key)
    ) {
      return;
    }

    event.preventDefault();

    if (!event.repeat) {
      this.toggle();
    }
  }

  private toggle() {
    if (this.isOpen) {
      this.requestClose('trigger');

      return;
    }

    this.isOpenedByPerson = true;
    this.isOpen = true;
    this.isOpenedByPerson = false;
  }

  private enter() {
    const { el, trigger, box, content, placement, distance, closedBy } = this;

    if (!trigger || !box || !content || !el.isConnected) {
      return;
    }

    // The text can be different by now.
    this.triggerName = popoverTriggerService.nameOf(trigger);

    popoverService.open({
      element: el,
      trigger,
      box,
      content,
      placement,
      distance,
      closedBy,
      onEscape: () => this.requestClose('escape'),
      onOutside: () => this.requestClose('outside'),
      onHidden: () => this.close('code'),
    });
  }

  /** Hides it, and gives the focus back to the trigger if it would be lost. */
  private leave() {
    const { activeElement } = this.el.getRootNode() as Document | ShadowRoot;

    const isFocusInside =
      activeElement === this.el ||
      (this.el.contains(activeElement) &&
        !this.trigger?.contains(activeElement));

    // Safari doesn't give the focus to a button that people click.
    const isFocusNowhere =
      ['button', 'escape'].includes(this.reason) &&
      document.activeElement === document.body;

    if (isFocusInside || isFocusNowhere) {
      this.trigger?.focus({ preventScroll: true });
    }

    popoverService.close(this.el);
  }

  /** Code can open it while people do something else, so then the focus only moves if the content asks for it. */
  private focusStart() {
    const wanted = findAutofocus(this.el);

    if (wanted || this.isOpenedByPerson) {
      (wanted ?? this.content)?.focus();
    }
  }

  private close(reason: PopoverCloseReason) {
    if (this.isOpen) {
      this.reason = reason;
      this.isOpen = false;
    }
  }

  private requestClose(reason: PopoverBeforeCloseDetail['reason']) {
    if (!this.zweBeforeClose.emit({ reason }).defaultPrevented) {
      this.close(reason);
    }
  }

  private onResize() {
    const { content } = this;

    if (this.isShown && content) {
      popoverService.update(this.el);
      this.isScrollable = content.scrollHeight > content.clientHeight;
    }
  }
}
