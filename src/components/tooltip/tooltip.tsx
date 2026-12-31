import {
  Component,
  Element,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { TooltipPlacement } from '@models/tooltip.model';
import { focusService, isOtherElement } from '@services/focus.service';
import { addHtmlStyles, createHtml, textOf } from '@utils/html';
import { tooltipLayerService } from './tooltip-layer.service';
import { tooltipTextService } from './tooltip-text.service';

/**
 * How long the tooltip stays after the pointer leaves, in milliseconds. Enough to move the pointer onto it, with more
 * time when there is a link to go to, and for each pixel of the distance.
 */
const HIDE_DELAY = 150;
const HIDE_DELAY_WITH_LINKS = 300;
const HIDE_DELAY_PER_PIXEL = 5;

/** How long a finger has to stay on a button before the tooltip shows, in milliseconds. */
const HOLD_DELAY = 500;
/** How many pixels a finger can move meanwhile. It never stays completely still. */
const HOLD_TOLERANCE = 10;

const HTML_SLOT = 'html';

/**
 * A short text about the element inside it, which shows on hover and on keyboard focus. Escape hides it, but a click doesn't.
 * On touch screens, it shows on a tap on an icon or a text, and when people touch and hold a button.
 *
 * Only use it for something that needs an explanation or a link to the documentation, and put it on an icon next to
 * that. Buttons, links and fields that explain themselves need no tooltip, and on touch screens few people find one
 * on a button. Form elements have a `tooltip` of their own, for an icon next to their label.
 *
 * Screen readers get the text as the description of that element, or as its name if it has none, such as a button
 * with only an icon. The keyboard can also reach an icon or a text with a tooltip.
 *
 * @slot - The one element that the tooltip is about, such as a button, an icon or a text.
 * @part tooltip - The box with the text.
 */
@Component({ tag: 'zwe-tooltip', styleUrl: 'tooltip.scss', shadow: true })
export class ZweTooltip {
  @Element() el!: HTMLElement;

  /**
   * What the tooltip says: a text, or simple HTML such as links, bold words and lists. Without it, there is no tooltip.
   * Classes of the page work in it. Tags, attributes and styles that are not safe are left out.
   *
   * Escape anything that a user typed, at least each `&` and `<`. Without that, a part of the text can disappear, and it
   * could use your classes or link to a bad site.
   */
  @Prop() content = '';

  /** @internal Set by form elements. Shows a question mark icon instead of an element of the page. */
  @Prop() hasIcon = false;

  /** Whether the keyboard can only reach the element because of the tooltip. */
  @State() isMadeReachable = false;

  @State() hasLinks = false;

  /**
   * Where it shows: `top`, `bottom`, `start` or `end`, in the middle of that side. To line up the edges instead, add
   * the edge: `top-start`, `top-end`, `bottom-start`, `bottom-end`, `start-top`, `start-bottom`, `end-top` or
   * `end-bottom`. It moves to another side when there is no room.
   */
  @Prop() placement: TooltipPlacement = 'top';

  /**
   * How many pixels there are between the element and the tooltip. With a negative number, the tooltip overlaps the
   * element, but only on the side of `placement`. If it moves to another side, the default distance is used instead.
   */
  @Prop() distance = 6;

  /** How many milliseconds the pointer has to stay on the element before the tooltip shows. */
  @Prop() delay = 500;

  private slotElement?: HTMLSlotElement;
  private bubble?: HTMLElement;
  /** The element that the tooltip is about. */
  private trigger?: HTMLElement;
  /** What has the focus inside the trigger, also in its shadow DOM. */
  private focused?: Element;
  /** Where the focus goes back to from a link in the tooltip. */
  private focusOrigin?: HTMLElement;
  private timer?: ReturnType<typeof setTimeout>;
  private isHovered = false;
  private hasKeyboardFocus = false;
  /** Whether people can type in what has the focus. */
  private isTextField = false;
  private isTouched = false;
  /** Whether it shows because of a tap. */
  private isTapped = false;
  private holdTimer?: ReturnType<typeof setTimeout>;
  /** Where the finger went down that can become a hold. */
  private holdStart?: { x: number; y: number };
  /** Whether the last touch was a hold. The click after it must not run the action of the button. */
  private wasHeld = false;
  /** What the tooltip says, without HTML. Empty if there is nothing to show. */
  private plainText = '';
  private readonly onTapElsewhere = (event: Event) => {
    if (!event.composedPath().includes(this.el)) {
      this.hide();
    }
  };

  private readonly onMoveAway = (event: PointerEvent) => {
    if (!this.isOnBubble(event)) {
      document.removeEventListener('pointermove', this.onMoveAway);
      this.hideSoon();
    }
  };

  connectedCallback() {
    this.updateContent();
    // Only after it was moved. The first time, there is no slot yet.
    this.updateTrigger();
  }

  disconnectedCallback() {
    this.isHovered = false;
    this.hasKeyboardFocus = false;
    this.endHold();
    this.hide();
    this.clearTexts();
    this.trigger = undefined;
  }

  componentDidLoad() {
    // The slot only reports a change for an element of the page, and not for its own icon.
    if (this.hasIcon) {
      this.updateTrigger();
    }
  }

  componentDidRender() {
    if (!this.bubble) {
      return;
    }

    if (this.plainText) {
      const { placement, distance } = this;
      tooltipLayerService.update(this.bubble, { placement, distance });
    } else {
      this.hide();
    }
  }

  @Watch('content')
  updateContent() {
    // Looks for it in the page, because a copy of this element already has one.
    this.el.querySelector(`:scope > [slot="${HTML_SLOT}"]`)?.remove();
    this.plainText = '';
    this.hasLinks = false;

    if (this.content) {
      const element = createHtml(this.content, HTML_SLOT);

      this.plainText = textOf(element);
      this.hasLinks = !!element.querySelector('a[href]');
      addHtmlStyles(this.el);
      this.el.append(element);
    }

    this.updateTexts();
  }

  @Listen('pointerenter')
  onPointerEnter(event: PointerEvent) {
    // A finger doesn't hover. It taps, which `onClick` handles.
    if (event.pointerType === 'touch') {
      return;
    }

    clearTimeout(this.timer);
    document.removeEventListener('pointermove', this.onMoveAway);
    this.isHovered = true;
    this.timer = setTimeout(
      () => this.show(),
      tooltipLayerService.isActive ? 0 : this.delay,
    );
  }

  @Listen('pointerleave')
  onPointerLeave(event: PointerEvent) {
    if (event.pointerType === 'touch') {
      return;
    }

    clearTimeout(this.timer);
    this.isHovered = false;
    // The pointer can go on to the part of the text that is not over the element.
    this.letThrough(false);

    // It is already there, but the browser only notices when it moves again. Until then, it can rest on the text.
    if (this.isOnBubble(event)) {
      document.addEventListener('pointermove', this.onMoveAway);
    } else {
      this.hideSoon();
    }
  }

  @Listen('pointermove')
  onPointerMove({ clientX, clientY }: PointerEvent) {
    if (
      this.holdStart &&
      Math.hypot(clientX - this.holdStart.x, clientY - this.holdStart.y) >
        HOLD_TOLERANCE
    ) {
      this.endHold();
    }

    if (this.isOverlapping(new DOMRect(clientX, clientY))) {
      this.letThrough(true);
    }
  }

  @Listen('pointerdown')
  onPointerDown(event: PointerEvent) {
    this.isTouched = event.pointerType === 'touch';
    this.wasHeld = false;
    this.endHold();

    // From now on, the pointer decides, also if the keyboard was used before. But people can still type in a field.
    if (!this.isTextField) {
      this.hasKeyboardFocus = false;
    }

    // Not every phone gives the focus to a link. So without this, the tooltip would be gone before the click.
    if (this.isTouched && this.isInBubble(event)) {
      this.keepUntilTapElsewhere();
    }

    if (!this.hasKeyboardFocus && !this.isHovered && !this.isTapped) {
      this.hide();
    }

    if (this.isTouched && event.isPrimary && this.isOnButton(event)) {
      this.startHold(event);
    }
  }

  @Listen('pointerup')
  @Listen('pointercancel')
  onPointerEnd() {
    this.endHold();
  }

  @Listen('contextmenu')
  onContextMenu(event: Event) {
    // Some phones open a menu when people touch and hold, which would cover the tooltip.
    if (this.holdStart || this.wasHeld) {
      event.preventDefault();
    }
  }

  @Listen('click', { capture: true })
  onClickCapture(event: MouseEvent) {
    // A click from the keyboard or from code has no count, and is never the end of a hold.
    if (this.wasHeld && event.detail > 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }

    this.wasHeld = false;
  }

  @Listen('click')
  onClick(event: MouseEvent) {
    const isInBubble = this.isInBubble(event);

    if (!isInBubble && !this.isMadeReachable) {
      return;
    }

    const path = event.composedPath();
    const own = path.slice(0, path.indexOf(this.el));
    const parents = path.slice(own.length);

    // The label would move the focus to its field, or check its checkbox. It leaves links alone.
    if (
      parents.some(parent => parent instanceof HTMLLabelElement) &&
      !own.some(each => each instanceof HTMLAnchorElement && each.href)
    ) {
      event.preventDefault();
    }

    if (!isInBubble && this.isTouched) {
      this.show();
      this.keepUntilTapElsewhere();
    }
  }

  @Listen('focusin')
  onFocusIn(event: FocusEvent) {
    const [focused] = event.composedPath() as HTMLElement[];
    // Not after a click on a button, but always in a field that people type in.
    this.hasKeyboardFocus = focused.matches(':focus-visible');
    this.isTextField = focused.matches(':read-write');

    // A link in the tooltip, which stays open for it.
    if (this.isInBubble(event)) {
      return;
    }

    this.focusOrigin = focused;
    // The content can be different by now, for example an icon that got a label.
    this.updateTrigger();

    // Another custom element can also have the focus itself.
    if (focused !== this.trigger || isOtherElement(focused)) {
      this.focused = focused;
      tooltipTextService.setOnInner(focused, this.plainText);
    }

    if (this.hasKeyboardFocus) {
      this.show();
    }
  }

  @Listen('focusout')
  onFocusOut({ relatedTarget }: FocusEvent) {
    if (this.focused) {
      tooltipTextService.clear(this.focused);
      this.focused = undefined;
    }

    // From the element to a link in the tooltip, or back.
    if (relatedTarget instanceof Node && this.el.contains(relatedTarget)) {
      return;
    }

    this.hasKeyboardFocus = false;
    this.isTextField = false;

    // A tap on the tooltip itself also takes the focus away, but gives it to nothing else.
    if (!this.isHovered && !(this.isTapped && !relatedTarget)) {
      this.hide();
    }
  }

  render() {
    return (
      <Host>
        <slot
          // The types don't know that a slot can have a class.
          {...{ class: { '--made-reachable': this.isMadeReachable } }}
          ref={slot => (this.slotElement = slot as HTMLSlotElement)}
          onSlotchange={() => this.updateTrigger()}
        >
          {this.hasIcon && (
            <zwe-icon name="circle-question-mark-solid"></zwe-icon>
          )}
        </slot>

        {/* Opened with `tooltipLayerService`. */}
        <div
          ref={bubble => (this.bubble = bubble)}
          part="tooltip"
          class="tooltip"
          // With links, it is a part of the page that people can go to.
          role={this.hasLinks ? undefined : 'tooltip'}
          popover="manual"
        >
          <div class="html">
            <slot name={HTML_SLOT}></slot>
          </div>
        </div>
      </Host>
    );
  }

  private updateTrigger() {
    const trigger = this.slotElement?.assignedElements({ flatten: true })[0] as
      | HTMLElement
      | undefined;

    if (trigger !== this.trigger) {
      this.hide();
      this.clearTexts();
      this.trigger = trigger;
    }

    this.updateTexts();
  }

  /** Gives the text to screen readers, and the keyboard a way to get to it. */
  private updateTexts() {
    const { trigger, plainText } = this;

    if (trigger) {
      if (!plainText) {
        focusService.remove(trigger);
      }

      this.isMadeReachable = !!plainText && focusService.add(trigger);
      tooltipTextService.setOnTrigger(
        trigger,
        plainText,
        focusService.isPlain(trigger),
      );
    }

    if (this.focused) {
      tooltipTextService.setOnInner(this.focused, plainText);
    }
  }

  private clearTexts() {
    if (this.trigger) {
      focusService.remove(this.trigger);
    }

    for (const element of [this.trigger, this.focused]) {
      if (element) {
        tooltipTextService.clear(element);
      }
    }

    this.focused = undefined;
  }

  /** Whether something is over the element that the tooltip is about. */
  private isOverlapping({ left, right, top, bottom }: DOMRect) {
    const target = this.trigger?.getBoundingClientRect();

    return (
      !!target &&
      left < target.right &&
      right > target.left &&
      top < target.bottom &&
      bottom > target.top
    );
  }

  private isOnBubble({ clientX, clientY }: PointerEvent) {
    const bubble = this.bubble?.getBoundingClientRect();

    return (
      !!bubble &&
      clientX > bubble.left &&
      clientX < bubble.right &&
      clientY > bubble.top &&
      clientY < bubble.bottom
    );
  }

  /** Whether the mouse goes through the text. So people can still click on the element where the text is over it. */
  private letThrough(isLetThrough: boolean) {
    if (this.bubble) {
      this.bubble.style.pointerEvents = isLetThrough ? 'none' : '';
    }
  }

  /** After a moment, so that the pointer can go from the element to the text. */
  private hideSoon() {
    clearTimeout(this.timer);

    if (!this.hasKeyboardFocus) {
      const delay = this.hasLinks ? HIDE_DELAY_WITH_LINKS : HIDE_DELAY;

      this.timer = setTimeout(
        () => this.hide(),
        delay + Math.max(this.distance, 0) * HIDE_DELAY_PER_PIXEL,
      );
    }
  }

  private show() {
    clearTimeout(this.timer);

    if (
      this.plainText &&
      this.trigger &&
      this.bubble?.isConnected &&
      !this.bubble.matches(':popover-open')
    ) {
      tooltipLayerService.open({
        anchor: this.trigger,
        bubble: this.bubble,
        placement: this.placement,
        distance: this.distance,
        onClose: () => this.hide(),
      });

      this.letThrough(this.isOverlapping(this.bubble.getBoundingClientRect()));
    }
  }

  private startHold({ clientX, clientY }: PointerEvent) {
    this.holdStart = { x: clientX, y: clientY };

    this.holdTimer = setTimeout(() => {
      this.endHold();
      this.show();

      // It doesn't show without a text, or behind a dialog. Then the button works as usual.
      if (this.bubble?.matches(':popover-open')) {
        this.wasHeld = true;
        this.keepUntilTapElsewhere();
      }
    }, HOLD_DELAY);
  }

  private endHold() {
    clearTimeout(this.holdTimer);
    this.holdStart = undefined;
  }

  /** Not for a link, because phones have their own menu for it, and not for the buttons that are a part of a field. */
  private isOnButton(event: Event) {
    const target = event.target as HTMLElement;
    const button = target.closest('button, [role="button"]');

    return (
      !this.isMadeReachable &&
      !this.isInBubble(event) &&
      !target.closest('a[href]') &&
      !!button &&
      this.el.contains(button)
    );
  }

  private isInBubble(event: Event) {
    return !!this.bubble && event.composedPath().includes(this.bubble);
  }

  private keepUntilTapElsewhere() {
    this.isTapped = true;

    window.addEventListener('pointerdown', this.onTapElsewhere, {
      capture: true,
    });
  }

  private hide() {
    const { activeElement } = this.el.getRootNode() as Document | ShadowRoot;

    // From a link, which can't keep the focus when it is hidden.
    if (
      activeElement?.closest(`[slot="${HTML_SLOT}"]`)?.parentElement === this.el
    ) {
      this.focusOrigin?.focus({ preventScroll: true });
    }

    clearTimeout(this.timer);
    this.isTapped = false;
    document.removeEventListener('pointermove', this.onMoveAway);
    window.removeEventListener('pointerdown', this.onTapElsewhere, {
      capture: true,
    });

    if (this.bubble) {
      tooltipLayerService.close(this.bubble);
    }
  }
}
