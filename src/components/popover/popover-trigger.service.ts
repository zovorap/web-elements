import { focusService } from '@services/focus.service';

const TOOLTIP_TAG = 'zwe-tooltip';

/** Makes the element that opens a popover work like a button, also for the keyboard and for screen readers. */
class PopoverTriggerService {
  /** The elements that got the role of a button from here. */
  private readonly buttons = new WeakSet<Element>();

  /** The element in the slot, or the one inside a tooltip there. */
  find(slot?: HTMLSlotElement): HTMLElement | undefined {
    const [element] = slot?.assignedElements({ flatten: true }) ?? [];

    // The tooltip has no box of its own, so nothing could be next to it.
    return (
      element?.localName === TOOLTIP_TAG ? element.firstElementChild : element
    ) as HTMLElement | undefined;
  }

  /** Returns whether the keyboard can only reach the element because of this, such as an icon. */
  add(trigger: HTMLElement, isExpanded: boolean): boolean {
    const isMadeReachable = focusService.add(trigger);
    const role = trigger.getAttribute('role');

    // A tooltip makes an image of an icon, which screen readers would not call something to click on.
    if (isMadeReachable && (!role || role === 'img')) {
      trigger.setAttribute('role', 'button');
      this.buttons.add(trigger);
    }

    trigger.setAttribute('aria-haspopup', 'dialog');
    this.setExpanded(trigger, isExpanded);

    return isMadeReachable;
  }

  setExpanded(trigger: HTMLElement | undefined, isExpanded: boolean): void {
    trigger?.setAttribute('aria-expanded', String(isExpanded));
  }

  remove(trigger: HTMLElement): void {
    focusService.remove(trigger);
    trigger.removeAttribute('aria-haspopup');
    trigger.removeAttribute('aria-expanded');

    if (this.buttons.delete(trigger)) {
      trigger.removeAttribute('role');
    }
  }

  /** What screen readers call the element, or an empty text if that is not easy to find out. */
  nameOf(trigger: HTMLElement): string {
    const icon = trigger.matches('zwe-icon')
      ? trigger
      : trigger.querySelector('zwe-icon');

    return (
      trigger.getAttribute('aria-label') ||
      trigger.textContent?.trim() ||
      (icon as HTMLZweIconElement | null)?.label ||
      ''
    );
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const popoverTriggerService = new PopoverTriggerService();
export type { PopoverTriggerService };
