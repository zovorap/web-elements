/** What people can already reach with the keyboard, or not reach on purpose, such as a disabled button. */
const FOCUSABLE =
  'a, button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]';

/** What has an action for its whole content. Nothing in it can have the focus itself. */
const ACTION =
  'a[href], button, summary, [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"]';

/** Our own elements that only show something, so they never have the focus. */
const DISPLAY_TAGS = new Set(['zwe-icon', 'zwe-pill']);

/** Custom elements take care of the focus themselves, apart from those that only show something. */
export const isOtherElement = ({ localName }: Element) =>
  localName.includes('-') && !DISPLAY_TAGS.has(localName);

/**
 * Lets people reach something that can't have the focus itself, such as an icon or a text, because it has a tooltip or
 * opens a popover. Only for the elements, not for apps.
 */
class FocusService {
  /** The elements that got their `tabindex` from here. */
  private readonly added = new WeakSet<Element>();

  /** Whether nothing in the element can have the focus, apart from what `add` did. */
  isPlain(trigger: Element): boolean {
    return (
      (this.added.has(trigger) || !this.isFocusable(trigger)) &&
      ![...trigger.querySelectorAll('*')].some(each => this.isFocusable(each))
    );
  }

  /** Makes the element reachable with the Tab key. Returns whether it is, because it can be a part of a button. */
  add(trigger: Element): boolean {
    if (!this.isPlain(trigger) || this.isInAction(trigger)) {
      this.remove(trigger);

      return false;
    }

    if (!this.added.has(trigger)) {
      trigger.setAttribute('tabindex', '0');
      this.added.add(trigger);
    }

    return true;
  }

  remove(trigger: Element): void {
    if (this.added.delete(trigger)) {
      trigger.removeAttribute('tabindex');
    }
  }

  private isFocusable(element: Element) {
    return element.matches(FOCUSABLE) || isOtherElement(element);
  }

  /** Looks through slots, because one of our own elements can put its content in a button. */
  private isInAction(trigger: Element) {
    // One that is reachable from here can have got the role of a button after that.
    let node: Node | null = this.added.has(trigger)
      ? trigger.parentNode
      : trigger;

    while (node) {
      if (node instanceof Element && node.matches(ACTION)) {
        return true;
      }

      node =
        node instanceof ShadowRoot
          ? node.host
          : ((node as Element).assignedSlot ?? node.parentNode);
    }

    return false;
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const focusService = new FocusService();
export type { FocusService };
