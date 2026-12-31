import type { Placement } from '@models/placement.model';
import { fixedRectOf } from './fixed-rect';

/** Between the box and the edge of the window, in pixels. */
const EDGE = 8;

/** The same as the default of `distance` in the elements, where the documentation reads it. */
const DEFAULT_DISTANCE = 6;

/** With less room than this, a box that can shrink covers a part of its element instead. In pixels. */
const MIN_HEIGHT = 120;

type Side = 'top' | 'bottom' | 'left' | 'right';

const OPPOSITES: Record<Side, Side> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

type PlaceOptions = {
  /** The element that the box belongs to. */
  anchor: HTMLElement;
  placement: Placement;
  /** Between the element and the box, in pixels. With a negative one, they overlap. */
  distance: number;
  /** Whether the box gets less high when it doesn't fit on any side, because its content can scroll. */
  canShrink?: boolean;
};

/** Turns a part of a placement into a side of the screen. */
function toSide(part: string, isRightToLeft: boolean): Side {
  if (part === 'start' || part === 'end') {
    return (part === 'start') === isRightToLeft ? 'right' : 'left';
  }

  return part === 'bottom' ? 'bottom' : 'top';
}

const keepIn = (start: number, size: number, windowSize: number) =>
  Math.max(Math.min(start, windowSize - size - EDGE), EDGE);

/**
 * Puts a box with `position: fixed` on the side of an element that `placement` asks for, or on another one if only that
 * has enough room.
 */
export function placeBeside(
  box: HTMLElement,
  { anchor, placement, distance, canShrink = false }: PlaceOptions,
): void {
  if (canShrink) {
    // Measures how high it wants to be. The browser doesn't paint in between.
    box.style.maxBlockSize = '';
  }

  const target = fixedRectOf(anchor, box);
  const { width, height: wantedHeight } = box.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  let height = wantedHeight;

  const isRightToLeft = getComputedStyle(anchor).direction === 'rtl';
  const [wantedSide, edge] = placement.split('-');
  const wanted = toSide(wantedSide, isRightToLeft);
  // A negative distance is meant for the wanted side, for example to cover the label of a field but not its box.
  const otherDistance = distance < 0 ? DEFAULT_DISTANCE : distance;

  const distanceAt = (side: Side) =>
    side === wanted ? distance : otherDistance;

  const room: Record<Side, number> = {
    top: target.top - distanceAt('top') - EDGE - height,
    bottom: clientHeight - target.bottom - distanceAt('bottom') - EDGE - height,
    left: target.left - distanceAt('left') - EDGE - width,
    right: clientWidth - target.right - distanceAt('right') - EDGE - width,
  };

  const sides: Side[] = [wanted, OPPOSITES[wanted], 'top', 'bottom'];

  const side =
    sides.find(each => room[each] >= 0) ??
    (room.top > room.bottom ? 'top' : 'bottom');

  if (canShrink && room[side] < 0) {
    height = Math.min(height, Math.max(height + room[side], MIN_HEIGHT));
    box.style.maxBlockSize = `${height}px`;
  }

  const edgeSide = edge ? toSide(edge, isRightToLeft) : undefined;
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
  box.style.left = `${keepIn(x, width, clientWidth)}px`;
  box.style.top = `${keepIn(y, height, clientHeight)}px`;
}
