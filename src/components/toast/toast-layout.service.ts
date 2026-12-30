import type { ToastListBox } from './toast-layout.model';

/** Keeps the messages of all `zwe-toast` elements on the page apart. Only for that element, not for apps. */
class ToastLayoutService {
  /** All elements on the page, and what to call when their countdowns have to wait or go on. */
  private readonly elements = new Map<HTMLElement, () => void>();
  /** The ones that have the pointer or the keyboard focus. */
  private readonly waiting = new Set<HTMLElement>();
  /** The lists of all elements, in the order in which they appeared, so that open messages keep their order. */
  private readonly lists = new Set<HTMLElement>();
  private observer?: ResizeObserver;

  /** Whether the countdowns of all elements have to wait. Their messages can be in one stack. */
  get isWaiting(): boolean {
    return this.waiting.size > 0;
  }

  /** Adds an element that came to the page. */
  connect(element: HTMLElement, onWaitingChange: () => void): void {
    this.elements.set(element, onWaitingChange);
  }

  /** Forgets an element that left the page, and gives its room to the others. */
  disconnect(element: HTMLElement): void {
    this.elements.delete(element);
    this.setWaiting(element, false);
    this.arrange();
  }

  /** Makes the countdowns of all elements wait while one of them has the pointer or the keyboard focus. */
  setWaiting(element: HTMLElement, isWaiting: boolean): void {
    if (isWaiting) {
      this.waiting.add(element);
    } else {
      this.waiting.delete(element);
    }

    for (const onWaitingChange of this.elements.values()) {
      onWaitingChange();
    }
  }

  /** Places all lists so that they don't cover each other. An element passes its own, one for each position. */
  arrange(lists: Iterable<HTMLElement> = []): void {
    for (const list of lists) {
      this.lists.add(list);
      this.observe(list);
    }

    const boxes: ToastListBox[] = [];

    for (const list of this.lists) {
      if (!list.isConnected) {
        this.lists.delete(list);
      } else if (list.offsetHeight > 0) {
        boxes.push(this.measure(list));
      }
    }

    // First reads everything and then writes, so that the browser has to calculate the layout only once.
    this.place(boxes.filter(({ isTop }) => isTop));
    this.place(boxes.filter(({ isTop }) => !isTop));
  }

  /** Places everything again when the screen or a message of this list gets another size. */
  private observe(list: HTMLElement) {
    // Not made with the service, because that also happens on a server.
    this.observer ??= new ResizeObserver(() =>
      requestAnimationFrame(() => this.arrange()),
    );

    for (const element of [list.parentElement, ...list.children]) {
      if (element) {
        this.observer.observe(element);
      }
    }
  }

  private measure(list: HTMLElement): ToastListBox {
    const isTop = list.classList.contains('--top');
    const region = (list.parentElement ?? list).getBoundingClientRect();
    const toasts = [...list.children].map(toast =>
      toast.getBoundingClientRect(),
    );

    return {
      list,
      isTop,
      left: Math.min(...toasts.map(({ left }) => left)),
      right: Math.max(...toasts.map(({ right }) => right)),
      height: list.scrollHeight,
      origin: isTop ? region.top : window.innerHeight - region.bottom,
      room: region.height,
      padding: Number.parseFloat(getComputedStyle(list).paddingBlockEnd),
    };
  }

  /** Places the lists at one edge of the screen. */
  private place(boxes: ToastListBox[]) {
    let offsets = this.stack(boxes);
    let limit = Number.POSITIVE_INFINITY;

    // Not enough room for all of them: each gets an equal part, and scrolls if that is too small.
    if (boxes.some(({ height, room }, i) => offsets[i] + height > room)) {
      limit = Math.min(...boxes.map(({ room }) => room)) / boxes.length;
      offsets = this.stack(boxes, limit);
    }

    for (const [i, { list }] of boxes.entries()) {
      // Leaves out what is the default.
      const before = offsets[i] > 0 ? `${offsets[i]}px` : '';
      const size = Number.isFinite(limit) ? `${limit}px` : '';

      if (before || size || list.hasAttribute('style')) {
        list.style.setProperty('--before', before);
        list.style.maxBlockSize = size;
      }
    }
  }

  /** How far each list has to move to be next to the earlier ones that are in its way. */
  private stack(boxes: ToastListBox[], limit = Number.POSITIVE_INFINITY) {
    const ends: number[] = [];

    return boxes.map((box, i) => {
      const inTheWay = ends.filter(
        (_, n) => boxes[n].left < box.right && box.left < boxes[n].right,
      );

      const start = Math.max(box.origin, ...inTheWay);

      // Two lists share the space between them.
      ends[i] = start + Math.min(box.height, limit) - box.padding;

      return start - box.origin;
    });
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const toastLayoutService = new ToastLayoutService();
export type { ToastLayoutService };
