import type { TooltipPlacement } from '@models/tooltip.model';
import { dialogLayerService } from '@services/dialog.service';
import { dropdownService } from '@services/dropdown.service';
import { popoverService } from '@services/popover.service';
import { containsDeep } from '@utils/contains';
import { followElement } from '@utils/follow-element';
import { placeBeside } from '@utils/place-beside';

type OpenTooltip = {
  /** The element that the tooltip is about. */
  anchor: HTMLElement;
  bubble: HTMLElement;
  placement: TooltipPlacement;
  /** Between the element and the tooltip, in pixels. With a negative one, they overlap. */
  distance: number;
  /** Called when something else hides the tooltip: Escape, another tooltip, or scrolling its element out of view. */
  onClose: () => void;
};

/**
 * Shows the one tooltip that is open, next to its element. The bubble is a popover, so nothing on the page can cover
 * it or cut it off, not even a dialog.
 */
class TooltipLayerService {
  private current?: OpenTooltip;
  private unfollow?: () => void;
  private observer?: IntersectionObserver;
  private readonly onKeyDown = (event: KeyboardEvent) => this.escape(event);

  constructor() {
    // A click on the element can open these, and the tooltip would be on top of them or stay behind.
    dialogLayerService.subscribe(() => this.closeInactive());
    dropdownService.subscribe(() => this.closeInactive());
    popoverService.subscribe(() => this.closeInactive());
  }

  /** Whether any tooltip is open. The next one doesn't have to wait then. */
  get isActive(): boolean {
    return !!this.current;
  }

  /** Does nothing while the element has its own menu or popover open, or is behind a dialog. */
  open(tooltip: OpenTooltip): void {
    if (this.isInactive(tooltip.anchor)) {
      return;
    }

    this.current?.onClose();
    this.current = tooltip;
    tooltip.bubble.showPopover();
    this.place();

    this.unfollow = followElement(tooltip.anchor, () => this.place());
    this.observer = this.watchView(tooltip);
    // On the way down, so that a dialog around it sees that the key is used.
    window.addEventListener('keydown', this.onKeyDown, { capture: true });
  }

  /** Shows a new text, placement or distance. Does nothing if the tooltip is not open. */
  update(
    bubble: HTMLElement,
    changes: Pick<OpenTooltip, 'placement' | 'distance'>,
  ): void {
    if (this.current?.bubble === bubble) {
      Object.assign(this.current, changes);
      this.place();
    }
  }

  /** Does nothing if the tooltip is not open. */
  close(bubble: HTMLElement): void {
    if (this.current?.bubble !== bubble) {
      return;
    }

    this.current = undefined;
    this.unfollow?.();
    this.observer?.disconnect();
    window.removeEventListener('keydown', this.onKeyDown, { capture: true });

    // The browser already hides a popover that is taken off the page.
    if (bubble.matches(':popover-open')) {
      bubble.hidePopover();
    }
  }

  private isInactive(anchor: HTMLElement) {
    const dialog = dialogLayerService.top;
    const menuAnchor = dropdownService.anchor;

    return (
      (!!dialog && !containsDeep(dialog, anchor)) ||
      (!!menuAnchor && containsDeep(anchor, menuAnchor)) ||
      popoverService.triggers.some(trigger => containsDeep(anchor, trigger))
    );
  }

  private closeInactive() {
    if (this.current && this.isInactive(this.current.anchor)) {
      this.current.onClose();
    }
  }

  private escape(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      this.current?.onClose();
    }
  }

  /** Hides the tooltip when its element is scrolled out of view. It may start there, while the page scrolls to it. */
  private watchView({ anchor, onClose }: OpenTooltip) {
    let wasInView = false;

    const observer = new IntersectionObserver(entries => {
      const isInView = !!entries.at(-1)?.isIntersecting;

      if (wasInView && !isInView) {
        onClose();
      }

      wasInView = isInView;
    });

    observer.observe(anchor);

    return observer;
  }

  private place() {
    if (this.current) {
      const { anchor, bubble, placement, distance } = this.current;
      placeBeside(bubble, { anchor, placement, distance });
    }
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const tooltipLayerService = new TooltipLayerService();
export type { TooltipLayerService };
