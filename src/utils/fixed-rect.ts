/**
 * Where an element is, counted from the place that `left: 0; top: 0` means for a box with `position: fixed`.
 *
 * That is not always the same place as for `getBoundingClientRect`: when people zoom in with two fingers on an iPhone,
 * the browser measures from the edge of what they see, but places the box from the edge of the whole window. So this
 * moves the box to that corner to see where it ends up. The browser doesn't paint in between.
 */
export function fixedRectOf(element: HTMLElement, box: HTMLElement): DOMRect {
  box.style.left = '0';
  box.style.top = '0';
  const corner = box.getBoundingClientRect();
  const { x, y, width, height } = element.getBoundingClientRect();

  return new DOMRect(x - corner.x, y - corner.y, width, height);
}
