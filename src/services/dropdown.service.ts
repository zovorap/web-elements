import { fixedRectOf } from '@utils/fixed-rect';
import { followElement } from '@utils/follow-element';

/** Between the field and the menu, and between the menu and the edge of the window, in pixels. */
const GAP = 4;
const EDGE = 8;

/** How long people can wait before the next letter starts a new word, in milliseconds. */
const TYPING_TIME = 500;

type OpenDropdown = {
  anchor: HTMLElement;
  menu: HTMLElement;
  onClose: () => void;
  canCover: boolean;
};

/**
 * Shows the one dropdown menu that is open, next to its field. Only for the elements, not for apps.
 * The menu is a popover, so nothing on the page can cover it or cut it off.
 */
class DropdownService {
  private current?: OpenDropdown;
  private text = '';
  private timer?: ReturnType<typeof setTimeout>;
  /** Stops keeping the menu at its field. */
  private unfollow?: () => void;
  private readonly listeners = new Set<() => void>();
  private readonly onPress = (event: Event) => this.closeOutside(event);

  /** The field or button of the open menu. */
  get anchor(): HTMLElement | undefined {
    return this.current?.anchor;
  }

  /**
   * `onClose` is called when something else closes the menu: a click next to it, or another menu that opens.
   * With `canCover`, the menu goes over the field if it doesn't fit next to it, instead of getting less high.
   */
  open(
    anchor: HTMLElement,
    menu: HTMLElement,
    onClose: () => void,
    { canCover = false } = {},
  ): void {
    this.current?.onClose();
    this.current = { anchor, menu, onClose, canCover };
    menu.style.minInlineSize = '';
    menu.showPopover();
    this.place();

    // Keeps its width while a filter hides the longest lines.
    menu.style.minInlineSize = `${menu.getBoundingClientRect().width}px`;

    const options = { capture: true, passive: true };
    window.addEventListener('pointerdown', this.onPress, options);
    this.unfollow?.();
    this.unfollow = followElement(anchor, () => this.place());

    for (const listener of this.listeners) {
      listener();
    }
  }

  /** Calls the function each time that a menu opens. */
  subscribe(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** Does nothing if the menu is not open. */
  close(menu: HTMLElement): void {
    if (this.current?.menu !== menu) {
      return;
    }

    this.current = undefined;
    this.text = '';

    this.unfollow?.();
    window.removeEventListener('pointerdown', this.onPress, true);

    // The browser already hides a menu that is taken off the page.
    if (menu.matches(':popover-open')) {
      menu.hidePopover();
    }
  }

  /** Whether people are in the middle of typing the start of a line. A space belongs to it then. */
  get isTyping(): boolean {
    return this.text !== '';
  }

  /** Adds a letter to what people type to find a line, and returns all of it. */
  type(letter: string): string {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.text = ''), TYPING_TIME);
    this.text += letter;

    return this.text;
  }

  private closeOutside(event: Event) {
    const { current } = this;
    const path = event.composedPath();

    if (
      current &&
      !path.includes(current.menu) &&
      !path.includes(current.anchor)
    ) {
      current.onClose();
    }
  }

  /** Puts the menu below the field, or above it if only there is enough room. */
  private place() {
    if (!this.current) {
      return;
    }

    const { anchor, menu, canCover } = this.current;
    const { style } = menu;
    style.bottom = 'auto';
    const field = fixedRectOf(anchor, menu);
    const { clientWidth, clientHeight } = document.documentElement;

    style.setProperty('--field-width', `${field.width}px`);
    style.setProperty('--room', `${clientHeight}px`);

    const below = clientHeight - field.bottom - GAP - EDGE;
    const above = field.top - GAP - EDGE;
    const height = menu.offsetHeight;
    const isAbove = height > below && above > below;

    if (canCover && height > Math.max(above, below)) {
      style.setProperty('--room', `${clientHeight - 2 * EDGE}px`);
      style.top = `${Math.max(clientHeight - height - EDGE, EDGE)}px`;
      style.bottom = 'auto';
    } else {
      style.setProperty('--room', `${Math.max(isAbove ? above : below, 0)}px`);
      style.top = isAbove ? 'auto' : `${field.bottom + GAP}px`;
      // From the bottom, so that it stays at the field when it gets shorter.
      style.bottom = isAbove ? `${clientHeight - field.top + GAP}px` : 'auto';
    }

    const { width } = menu.getBoundingClientRect();
    const isRightToLeft = getComputedStyle(anchor).direction === 'rtl';
    const left = isRightToLeft ? field.right - width : field.left;
    const furthest = clientWidth - width - EDGE;
    style.left = `${Math.max(Math.min(left, furthest), Math.min(field.left, EDGE))}px`;
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const dropdownService = new DropdownService();
export type { DropdownService };
