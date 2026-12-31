function readPosition(element: HTMLElement) {
  const { x, y, width, height } = element.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;

  return [x, y, width, height, clientWidth, clientHeight].join();
}

/**
 * Calls `onMove` each time that the element or the window has another place or size, until the returned function is
 * called. Checks every frame, because no event tells about everything that moves an element, such as an error that
 * appears above it, or scrolling in a shadow DOM.
 */
export function followElement(
  element: HTMLElement,
  onMove: () => void,
): () => void {
  let position = readPosition(element);
  let frame = requestAnimationFrame(check);

  function check() {
    // First, so that `onMove` can also stop it.
    frame = requestAnimationFrame(check);
    const next = readPosition(element);

    if (next !== position) {
      position = next;
      onMove();
    }
  }

  return () => cancelAnimationFrame(frame);
}
