import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dropdownService } from '@services/dropdown.service';
import { placeBeside } from '@utils/place-beside';

const anchor = document.createElement('button');
const box = document.createElement('div');
/** How far the zoomed part is from the corner of the window. */
const ZOOMED = { x: 90, y: 200 };

/** Measures like an iPhone while people zoom in: from the corner of what they see. */
function zoomIn() {
  const measure = Element.prototype.getBoundingClientRect;

  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const { x, y, width, height } = measure.call(this);

      return new DOMRect(x - ZOOMED.x, y - ZOOMED.y, width, height);
    },
  );
}

const placeOf = ({ offsetLeft, offsetTop }: HTMLElement) => ({
  left: offsetLeft,
  top: offsetTop,
});

beforeEach(() => {
  anchor.style.cssText =
    'position: fixed; box-sizing: border-box; left: 150px; top: 250px; width: 80px; height: 30px';
  box.style.cssText =
    'position: fixed; inset: auto; box-sizing: border-box; width: 100px; height: 40px; margin: 0; padding: 0; border: 0';
  box.popover = 'manual';
  document.body.append(anchor, box);
});

afterEach(() => {
  vi.restoreAllMocks();
  dropdownService.close(box);
  anchor.remove();
  box.remove();
});

describe('on a zoomed page on an iPhone', () => {
  it.each([
    ['top', { left: 140, top: 204 }],
    ['bottom-start', { left: 150, top: 286 }],
    ['end-top', { left: 236, top: 250 }],
  ] as const)(
    'places a tooltip or a popover next to its element: %s',
    (placement, place) => {
      box.showPopover();
      placeBeside(box, { anchor, placement, distance: 6 });
      expect(placeOf(box)).toEqual(place);
      zoomIn();
      placeBeside(box, { anchor, placement, distance: 6 });
      expect(placeOf(box)).toEqual(place);
    },
  );

  it.each([
    ['below', '250px', 284],
    ['above', `${window.innerHeight - 40}px`, window.innerHeight - 84],
  ])('places a menu or a calendar %s its field', (_name, top, expected) => {
    anchor.style.top = top;
    zoomIn();
    dropdownService.open(anchor, box, () => {});
    expect(placeOf(box)).toEqual({ left: 150, top: expected });
  });
});
