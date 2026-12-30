/** Moves the box of a dialog with the mouse. Only for `zwe-dialog`, not for apps. */
class DialogDragService {
  /** Starts moving the box, until people let go of the mouse. The event comes from its header. */
  start(event: PointerEvent, box: HTMLElement): void {
    const header = event.currentTarget as HTMLElement;
    const target = event.target as Element;

    // A trackpad counts as a mouse. On a touch screen, there is nothing to gain from moving it.
    if (
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      target.closest('button')
    ) {
      return;
    }

    const { x, y } = this.offsetOf(box);
    const startX = event.clientX - x;
    const startY = event.clientY - y;
    const controller = new AbortController();
    const { signal } = controller;

    // Also gets the events outside the window.
    header.setPointerCapture(event.pointerId);

    header.addEventListener(
      'pointermove',
      ({ clientX, clientY }) =>
        this.move(box, clientX - startX, clientY - startY),
      { signal },
    );

    header.addEventListener('lostpointercapture', () => controller.abort(), {
      signal,
    });
  }

  /** Brings the box back into view, after it or the window got another size. */
  keepInView(box: HTMLElement): void {
    if (box.style.translate) {
      const { x, y } = this.offsetOf(box);
      this.move(box, x, y);
    }
  }

  /** Puts the box back in the middle. */
  reset(box: HTMLElement): void {
    box.style.translate = '';
  }

  /** How far the box is from the middle. */
  private offsetOf(box: HTMLElement) {
    const [x = 0, y = 0] = box.style.translate
      .split(' ')
      .map(value => Number.parseFloat(value) || 0);

    return { x, y };
  }

  /** Never moves any part of the box off the screen. */
  private move(box: HTMLElement, x: number, y: number) {
    const screen = box.offsetParent;

    // Nothing is there while the dialog is closed.
    if (!screen) {
      return;
    }

    // These leave out how far it is moved already.
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = box;
    const right = screen.clientWidth - offsetLeft - offsetWidth;
    const bottom = screen.clientHeight - offsetTop - offsetHeight;
    const left = Math.max(-offsetLeft, Math.min(x, right));
    const top = Math.max(-offsetTop, Math.min(y, bottom));

    box.style.translate = `${left}px ${top}px`;
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const dialogDragService = new DialogDragService();
export type { DialogDragService };
