import type { TooltipPlacement } from '@models/tooltip.model';
import { dialogLayerService } from '@services/dialog.service';
import { dropdownService } from '@services/dropdown.service';
import { containsDeep } from '@utils/contains';
import { followElement } from '@utils/follow-element';

/** Between the tooltip and the edge of the window, in pixels. */
const EDGE = 8;

/** The same as the default of `distance` in the element, where the documentation reads it. */
const DEFAULT_DISTANCE = 6;

type Side = 'top' | 'bottom' | 'left' | 'right';

const OPPOSITES: Record<Side, Side> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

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
  }

  /** Whether any tooltip is open. The next one doesn't have to wait then. */
  get isActive(): boolean {
    return !!this.current;
  }

  /** Does nothing while the element has its own menu open, or is behind a dialog. */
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
      (!!menuAnchor && containsDeep(anchor, menuAnchor))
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

  /** Puts the bubble on the side that `placement` asks for, or on another one if only that has enough room. */
  private place() {
    if (!this.current) {
      return;
    }

    const { anchor, bubble, placement, distance } = this.current;
    const target = anchor.getBoundingClientRect();
    const { width, height } = bubble.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;

    const isRightToLeft = getComputedStyle(anchor).direction === 'rtl';
    const [wantedSide, edge] = placement.split('-');
    const wanted = this.toSide(wantedSide, isRightToLeft);
    // A negative distance is meant for the wanted side, for example to cover the label of a field but not its box.
    const otherDistance = distance < 0 ? DEFAULT_DISTANCE : distance;

    const distanceAt = (side: Side) =>
      side === wanted ? distance : otherDistance;

    const room: Record<Side, number> = {
      top: target.top - distanceAt('top') - EDGE - height,
      bottom:
        clientHeight - target.bottom - distanceAt('bottom') - EDGE - height,
      left: target.left - distanceAt('left') - EDGE - width,
      right: clientWidth - target.right - distanceAt('right') - EDGE - width,
    };

    const sides: Side[] = [wanted, OPPOSITES[wanted], 'top', 'bottom'];

    const side =
      sides.find(each => room[each] >= 0) ??
      (room.top > room.bottom ? 'top' : 'bottom');

    const edgeSide = edge ? this.toSide(edge, isRightToLeft) : undefined;
    // The place along the side. An edge of another side, after moving there, means the middle.
    let left = target.left + (target.width - width) / 2;
    let top = target.top + (target.height - height) / 2;

    if (edgeSide === 'left') {
      left = target.left;
    } else if (edgeSide === 'right') {
      left = target.right - width;
    } else if (edgeSide === 'top') {
      top = target.top;
    } else if (edgeSide === 'bottom') {
      top = target.bottom - height;
    }

    const gap = distanceAt(side);

    const places: Record<Side, [left: number, top: number]> = {
      top: [left, target.top - gap - height],
      bottom: [left, target.bottom + gap],
      left: [target.left - gap - width, top],
      right: [target.right + gap, top],
    };

    const [x, y] = places[side];
    bubble.style.left = `${this.keepIn(x, width, clientWidth)}px`;
    bubble.style.top = `${this.keepIn(y, height, clientHeight)}px`;
  }

  /** Turns a part of a placement into a side of the screen. */
  private toSide(part: string, isRightToLeft: boolean): Side {
    if (part === 'start' || part === 'end') {
      return (part === 'start') === isRightToLeft ? 'right' : 'left';
    }

    return part === 'bottom' ? 'bottom' : 'top';
  }

  private keepIn(start: number, size: number, windowSize: number) {
    return Math.max(Math.min(start, windowSize - size - EDGE), EDGE);
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const tooltipLayerService = new TooltipLayerService();
export type { TooltipLayerService };
