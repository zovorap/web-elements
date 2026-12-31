import { isOtherElement } from './tooltip-focus.service';

/** The id of the text that is added to the shadow DOM of one of our elements. */
const NOTE_ID = 'zwe-tooltip-text';

/** What can have a name of its own. On other tags, such as a `span`, screen readers ignore one. */
const NAMED = 'a[href], button, input, select, textarea, summary, [role]';

/** What already names an element without any text in it. */
const LABELLED =
  '[aria-label]:not([aria-label=""]), [aria-labelledby], [alt]:not([alt=""]), [label]:not([label=""])';

/**
 * Tells screen readers the text of a tooltip. They need it on the element that has the focus, and an id can't point
 * from there into the shadow DOM of the tooltip.
 */
class TooltipTextService {
  /** How to take the text back, for each element that has one. */
  private readonly undos = new WeakMap<Element, () => void>();

  /**
   * Gives the text to the element that a tooltip is about. It becomes the name of a button without one, such as a
   * button with only an icon, and else a description. `isPlain` is for something that can't have the focus itself.
   */
  setOnTrigger(trigger: Element, text: string, isPlain: boolean): void {
    this.clear(trigger);

    // In a field, for example, something inside gets the focus, and then the text.
    if (!text || isOtherElement(trigger)) {
      return;
    }

    const name = this.nameOf(trigger);
    const isIcon = trigger.localName === 'zwe-icon';

    // Without a role, screen readers would ignore the name of an icon.
    if (isPlain && (isIcon || !name) && !trigger.matches(NAMED)) {
      this.setAttribute(trigger, 'role', 'img');
      this.setAttribute(trigger, 'aria-label', name || text);
    }

    if (!name && (isPlain || trigger.matches(NAMED))) {
      this.setAttribute(trigger, 'aria-label', text);
    } else if (name !== text) {
      this.setAttribute(trigger, 'aria-description', text);
    }
  }

  /** Gives the text to something inside that element, while it has the focus. */
  setOnInner(element: Element, text: string): void {
    this.clear(element);
    const root = element.getRootNode();
    const ids = element.getAttribute('aria-describedby');

    if (!text) {
      return;
    }

    if (ids === null || !(root instanceof ShadowRoot)) {
      this.setAttribute(element, 'aria-description', text);

      return;
    }

    // Our form elements point to their errors, which would win over the attribute. So this is read after them.
    const note = document.createElement('span');
    note.id = NOTE_ID;
    note.hidden = true;
    note.textContent = text;
    root.append(note);
    element.setAttribute('aria-describedby', `${ids} ${NOTE_ID}`);

    this.addUndo(element, () => {
      note.remove();
      const now = element.getAttribute('aria-describedby') ?? '';
      element.setAttribute('aria-describedby', now.replace(` ${NOTE_ID}`, ''));
    });
  }

  clear(element: Element): void {
    this.undos.get(element)?.();
    this.undos.delete(element);
  }

  /** Leaves an attribute of the page itself as it is. */
  private setAttribute(element: Element, name: string, text: string) {
    if (element.hasAttribute(name)) {
      return;
    }

    element.setAttribute(name, text);

    this.addUndo(element, () => {
      if (element.getAttribute(name) === text) {
        element.removeAttribute(name);
      }
    });
  }

  private addUndo(element: Element, undo: () => void) {
    const earlier = this.undos.get(element);

    this.undos.set(element, () => {
      undo();
      earlier?.();
    });
  }

  /** What screen readers call the element already. Not exact, but empty only if there is nothing. */
  private nameOf(element: Element) {
    const { labels } = element as HTMLInputElement;

    // Frameworks set the label of an icon as a property, so there is no attribute.
    const icons = [element, ...element.querySelectorAll('zwe-icon')].filter(
      ({ localName }) => localName === 'zwe-icon',
    ) as HTMLZweIconElement[];

    const labelled = element.matches(LABELLED)
      ? element
      : element.querySelector(LABELLED);

    return (
      element.getAttribute('aria-label') ||
      element.textContent?.trim() ||
      labels?.[0]?.textContent?.trim() ||
      icons.find(({ label }) => label)?.label ||
      labelled?.getAttribute('label') ||
      labelled?.getAttribute('aria-label') ||
      labelled?.getAttribute('alt') ||
      element.getAttribute('title') ||
      (labelled ? 'labelled' : '')
    );
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const tooltipTextService = new TooltipTextService();
export type { TooltipTextService };
