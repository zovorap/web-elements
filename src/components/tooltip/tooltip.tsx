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
import { addHtmlStyles, createHtml, textOf } from '@utils/html';
import { isOtherElement, tooltipFocusService } from './tooltip-focus.service';
import { tooltipLayerService } from './tooltip-layer.service';
import { tooltipTextService } from './tooltip-text.service';

/**
 * How long the tooltip stays after the pointer leaves, in milliseconds. Enough to move the pointer onto it, with more
 * time when there is a link to go to, and for each pixel of the distance.
 */
const HIDE_DELAY = 150;
const HIDE_DELAY_WITH_LINKS = 300;
const HIDE_DELAY_PER_PIXEL = 5;

const HTML_SLOT = 'html';

/**
 * A short text about the element inside it, which shows on hover and on keyboard focus. Escape hides it, but a click doesn't.
 * On something without an action of its own, such as an icon, it also shows on a tap.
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

  /** The text to show, as plain text. Without it, there is no tooltip. */
  @Prop() text = '';

  /**
   * The same as `text`, but with simple HTML, such as links, bold words and lists. Shown instead of `text`.
   * Classes of the page work in it. Tags, attributes and styles that are not safe are left out.
   *
   * Use `text` for anything that a user typed: in `html`, it could still use your classes and link to a bad site.
   */
  @Prop() html = '';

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
  /** What the tooltip says, without HTML. Empty if there is nothing to show. */
  private plainText = '';
  private readonly onTapElsewhere = (event: Event) => {
    if (!event.composedPath().includes(this.el)) {
      this.hide();
    }
  };

  connectedCallback() {
    this.updateHtml();
    // Only after it was moved. The first time, there is no slot yet.
    this.updateTrigger();
  }

  disconnectedCallback() {
    this.isHovered = false;
    this.hasKeyboardFocus = false;
    this.hide();
    this.clearTexts();
    this.trigger = undefined;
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

  @Watch('html')
  updateHtml() {
    // Looks for it in the page, because a copy of this element already has one.
    this.el.querySelector(`:scope > [slot="${HTML_SLOT}"]`)?.remove();
    let text = this.text ?? '';
    this.hasLinks = false;

    if (this.html) {
      const content = createHtml(this.html, HTML_SLOT);

      text = textOf(content);
      this.hasLinks = !!content.querySelector('a[href]');
      addHtmlStyles(this.el);
      this.el.append(content);
    }

    this.plainText = text;
    this.updateTexts();
  }

  @Watch('text')
  onTextChange() {
    if (!this.html) {
      this.plainText = this.text ?? '';
      this.updateTexts();
    }
  }

  @Listen('pointerenter')
  onPointerEnter(event: PointerEvent) {
    // A finger doesn't hover. It taps, which `onClick` handles.
    if (event.pointerType === 'touch') {
      return;
    }

    clearTimeout(this.timer);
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

    if (!this.hasKeyboardFocus) {
      const delay = this.hasLinks ? HIDE_DELAY_WITH_LINKS : HIDE_DELAY;

      this.timer = setTimeout(
        () => this.hide(),
        delay + Math.max(this.distance, 0) * HIDE_DELAY_PER_PIXEL,
      );
    }
  }

  @Listen('pointermove')
  onPointerMove({ clientX, clientY }: PointerEvent) {
    if (this.isOverlapping(new DOMRect(clientX, clientY))) {
      this.letThrough(true);
    }
  }

  @Listen('pointerdown')
  onPointerDown(event: PointerEvent) {
    this.isTouched = event.pointerType === 'touch';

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
        ></slot>

        {/* Opened with `tooltipLayerService`. */}
        <div
          ref={bubble => (this.bubble = bubble)}
          part="tooltip"
          class="tooltip"
          // With links, it is a part of the page that people can go to.
          role={this.hasLinks ? undefined : 'tooltip'}
          popover="manual"
        >
          {this.html ? (
            <div class="html">
              <slot name={HTML_SLOT}></slot>
            </div>
          ) : (
            this.text
          )}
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
        tooltipFocusService.remove(trigger);
      }

      this.isMadeReachable = !!plainText && tooltipFocusService.add(trigger);
      tooltipTextService.setOnTrigger(
        trigger,
        plainText,
        tooltipFocusService.isPlain(trigger),
      );
    }

    if (this.focused) {
      tooltipTextService.setOnInner(this.focused, plainText);
    }
  }

  private clearTexts() {
    if (this.trigger) {
      tooltipFocusService.remove(this.trigger);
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

  /** Whether the mouse goes through the text. So people can still click on the element where the text is over it. */
  private letThrough(isLetThrough: boolean) {
    if (this.bubble) {
      this.bubble.style.pointerEvents = isLetThrough ? 'none' : '';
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
    window.removeEventListener('pointerdown', this.onTapElsewhere, {
      capture: true,
    });

    if (this.bubble) {
      tooltipLayerService.close(this.bubble);
    }
  }
}
