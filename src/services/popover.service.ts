import type { PopoverClosedBy, PopoverPlacement } from '@models/popover.model';
import { containsDeep } from '@utils/contains';
import { followElement } from '@utils/follow-element';
import { placeBeside } from '@utils/place-beside';
import { dialogLayerService } from './dialog.service';

const TOAST_TAG = 'zwe-toast';

type OpenPopover = {
  /** The `zwe-popover`. The element that opens it and the content are both inside. */
  element: HTMLElement;
  /** What people click to open it, and where it shows. */
  trigger: HTMLElement;
  box: HTMLElement;
  /** The part of the box that scrolls. */
  content: HTMLElement;
  placement: PopoverPlacement;
  distance: number;
  closedBy: PopoverClosedBy;
  onEscape: () => void;
  /** Called when people click outside it, if `closedBy` allows that. */
  onOutside: () => void;
  /** Called when the element that opens it is not visible anymore, for example because a dialog around it closed. */
  onHidden: () => void;
};

const isVisible = (element: HTMLElement) =>
  element.checkVisibility({ visibilityProperty: true });

/**
 * Knows which popovers are open, and keeps them next to the elements that open them. Only for the elements, not for apps.
 *
 * The boxes are popovers of the browser, so nothing on the page can cover them or cut them off. But they are manual
 * ones, because an app could not stop the browser from closing the other kind.
 */
class PopoverService {
  /** The last one is on top. */
  private popovers: OpenPopover[] = [];
  /** How to stop following the element of each popover. */
  private readonly unfollows = new Map<HTMLElement, () => void>();
  /** The popovers that people pressed outside of, until they let go. */
  private pressedOutside: OpenPopover[] = [];
  private readonly listeners = new Set<() => void>();
  /** Whether people hold the Tab key down. */
  private isTabKey = false;
  private readonly onAnyKey = ({ type, key }: KeyboardEvent) => {
    this.isTabKey = type === 'keydown' && key === 'Tab';
  };
  private readonly onKeyDown = (event: KeyboardEvent) => this.escape(event);
  private readonly onPointerDown = (event: Event) => this.press(event);
  private readonly onPointerUp = (event: Event) => this.release(event);

  /** The elements that opened a popover which is still open. */
  get triggers(): HTMLElement[] {
    return this.popovers.map(({ trigger }) => trigger);
  }

  /** Whether the Tab key moves the focus, and not a click or code. */
  get isTabbing(): boolean {
    return this.isTabKey;
  }

  open(popover: OpenPopover): void {
    if (!this.popovers.length) {
      this.listen();
    }

    const { element, trigger, box } = popover;
    this.popovers.push(popover);
    box.showPopover();
    this.place(popover);
    this.follow(element, trigger);
    this.notify();

    if (!isVisible(trigger)) {
      queueMicrotask(popover.onHidden);
    }
  }

  /** Shows a new placement or the like, or makes room for other content. Does nothing if it is not open. */
  update(
    element: HTMLElement,
    changes: Partial<
      Pick<OpenPopover, 'trigger' | 'placement' | 'distance' | 'closedBy'>
    > = {},
  ): void {
    const popover = this.find(element);

    if (!popover) {
      return;
    }

    if (changes.trigger && changes.trigger !== popover.trigger) {
      this.follow(element, changes.trigger);
    }

    Object.assign(popover, changes);
    this.place(popover);
  }

  /** Does nothing if it is not open. */
  close(element: HTMLElement): void {
    const popover = this.find(element);

    if (!popover) {
      return;
    }

    this.popovers = this.popovers.filter(each => each !== popover);
    this.unfollows.get(element)?.();
    this.unfollows.delete(element);

    // The browser already hides a popover that is taken off the page.
    if (popover.box.matches(':popover-open')) {
      popover.box.hidePopover();
    }

    if (!this.popovers.length) {
      this.unlisten();
    }
  }

  /** Calls the function each time that a popover opens. */
  subscribe(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** Whether people go on in the popover there: in its content, on the element that opens it, or in a message. */
  isInside(element: HTMLElement, path: EventTarget[]): boolean {
    return path.some(
      each =>
        each === element ||
        (each instanceof Element && each.localName === TOAST_TAG),
    );
  }

  private find(element: HTMLElement) {
    return this.popovers.find(popover => popover.element === element);
  }

  private follow(element: HTMLElement, trigger: HTMLElement) {
    this.unfollows.get(element)?.();

    this.unfollows.set(
      element,
      followElement(trigger, () => {
        if (isVisible(trigger)) {
          this.update(element);
        } else {
          this.find(element)?.onHidden();
        }
      }),
    );
  }

  private place({ trigger, box, content, placement, distance }: OpenPopover) {
    const { scrollTop } = content;
    placeBeside(box, {
      anchor: trigger,
      placement,
      distance,
      canShrink: true,
    });

    // Measuring the whole content scrolls it back to the start.
    if (content.scrollTop !== scrollTop) {
      content.scrollTop = scrollTop;
    }
  }

  private listen() {
    const options = { capture: true, passive: true };
    window.addEventListener('keydown', this.onAnyKey, options);
    window.addEventListener('keyup', this.onAnyKey, options);
    window.addEventListener('pointerdown', this.onPointerDown, options);
    window.addEventListener('pointerup', this.onPointerUp, options);
    // Not on the window, so that a dialog around it, which listens there, sees that the key is used.
    document.addEventListener('keydown', this.onKeyDown);
  }

  private unlisten() {
    this.pressedOutside = [];
    this.isTabKey = false;
    window.removeEventListener('keydown', this.onAnyKey, true);
    window.removeEventListener('keyup', this.onAnyKey, true);
    window.removeEventListener('pointerdown', this.onPointerDown, true);
    window.removeEventListener('pointerup', this.onPointerUp, true);
    document.removeEventListener('keydown', this.onKeyDown);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }

  /** The browser blocks a popover behind a dialog, so people are not going away from it then. */
  private isBehindDialog({ element }: OpenPopover) {
    const dialog = dialogLayerService.top;

    return !!dialog && !containsDeep(dialog, element);
  }

  private press(event: Event) {
    const path = event.composedPath();

    this.pressedOutside = this.popovers.filter(
      popover =>
        popover.closedBy === 'any' &&
        !this.isBehindDialog(popover) &&
        !this.isInside(popover.element, path),
    );
  }

  /** Waits until people let go, because a finger can also be about to scroll the page. */
  private release(event: Event) {
    const path = event.composedPath();
    const pressed = this.pressedOutside;
    this.pressedOutside = [];

    // The one on top first.
    for (const popover of pressed.reverse()) {
      if (
        this.popovers.includes(popover) &&
        !this.isInside(popover.element, path)
      ) {
        popover.onOutside();
      }
    }
  }

  private escape(event: KeyboardEvent) {
    // Something inside, such as an open menu, can have used the key already.
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
      return;
    }

    const popover = this.popovers
      .filter(each => each.closedBy !== 'none' && !this.isBehindDialog(each))
      .at(-1);

    if (!popover) {
      return;
    }

    event.preventDefault();

    // Holding the key must not close several of them.
    if (!event.repeat) {
      popover.onEscape();
    }
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const popoverService = new PopoverService();
export type { PopoverService };
