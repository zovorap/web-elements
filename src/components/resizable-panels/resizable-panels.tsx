import {
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { Orientation } from '@models/form.model';
import type { ResizablePanelsResizeDetail } from '@models/resizable-panels.model';
import type { PanelsRoom } from './resizable-panels-layout.model';
import { resizablePanelsLayoutService } from './resizable-panels-layout.service';

const PANEL_TAG = 'zwe-resizable-panel';
const ACTIVE = '--active';
/** How many pixels an arrow key moves a divider. */
const STEP = 16;

/** In CSS pixels, before they are rounded to pixels of the screen. */
const LINE = 1;
const HANDLE_EDGE = 1.5;
const HANDLE_LENGTH = 32;

type Panel = HTMLZweResizablePanelElement;

// A panel can still be a plain tag when its script loads after the one of its parent.
// Otherwise the attribute doesn't count, because it changes later than the property.
const read = (panel: Panel, name: 'size' | 'label') =>
  (name in panel ? panel[name] : panel.getAttribute(name)) ?? undefined;

const sizeOf = (panel: Panel) => read(panel, 'size');

/**
 * Two or more panels next to each other or below each other, with dividers between them that people can move.
 * When there is too little room, the panels are below each other at their own height, without resizing.
 *
 * @slot - Two or more `zwe-resizable-panel` elements.
 */
@Component({
  tag: 'zwe-resizable-panels',
  styleUrl: 'resizable-panels.scss',
  shadow: true,
})
export class ZweResizablePanels {
  @Element() el!: HTMLElement;

  /** Whether the panels are next to each other (`row`) or below each other (`column`). A column needs a height. */
  @Prop() orientation: Orientation = 'row';

  /** Stacks the panels of a row when the element is narrower than this many pixels. With 0, only when their smallest sizes don't fit. */
  @Prop() stackBelow = 480;

  /** What screen readers call a divider with `hasKeyboardResizing`. `{label}` is the `label` of the panel before it. */
  @Prop() dividerLabel = 'Resize {label}';

  /**
   * Lets people also move the dividers with the keyboard: with Tab, and then the arrow keys, Home and End. Turn it on
   * for people who can't use a mouse or touch, unless the app needs the arrow keys for something else.
   */
  @Prop() hasKeyboardResizing = false;

  @State() isStacked = false;

  /** How many pixels of the screen a CSS pixel has. Follows the scaling of the display and the zoom of the browser. */
  @State() pixelRatio = window.devicePixelRatio || 1;

  /** Fires after a person resizes panels, not after a change from code. While dragging, it waits until the end. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweResize!: EventEmitter<ResizablePanelsResizeDetail>;

  /** The smallest and largest sizes in pixels. */
  private limits: Pick<PanelsRoom, 'mins' | 'maxs'> = { mins: [], maxs: [] };
  /** Whether the change of a `size` comes from here. */
  private isWriting = false;
  /** The sizes that this element set itself, and the ones from before that. */
  private readonly written = new WeakMap<Panel, string>();
  private readonly original = new WeakMap<Panel, string | undefined>();
  private readonly observed = new Set<Element>();
  private mutationObserver?: MutationObserver;
  private resizeObserver?: ResizeObserver;
  private stopWatchingPixels?: () => void;

  connectedCallback() {
    this.mutationObserver = new MutationObserver(changes => {
      if (changes.some(({ target }) => target.parentElement === this.el)) {
        this.update();
      }
    });

    this.mutationObserver.observe(this.el, {
      attributeFilter: ['hidden'],
      subtree: true,
    });

    // Runs before the browser paints.
    this.resizeObserver = new ResizeObserver(entries => {
      if (entries.some(({ target }) => target === this.el)) {
        // Zooming also changes the size.
        this.pixelRatio = window.devicePixelRatio || 1;
        this.update();
      } else {
        this.describeDividers();
      }
    });

    this.watchPixels();
    this.update();
  }

  disconnectedCallback() {
    this.stopWatchingPixels?.();
    this.mutationObserver?.disconnect();
    this.resizeObserver?.disconnect();
    this.observed.clear();
  }

  /** Reads the panels again, and tells each what to look like. */
  @Watch('orientation')
  @Watch('stackBelow')
  @Watch('dividerLabel')
  @Watch('hasKeyboardResizing')
  update() {
    const panels = this.panels();
    const flex = resizablePanelsLayoutService.flexOf(panels.map(sizeOf));

    for (const panel of panels) {
      const size = sizeOf(panel);

      if (size !== this.written.get(panel)) {
        this.original.set(panel, size);
      }
    }

    this.limits = this.readLimits(panels);
    this.isStacked = this.shouldStack();

    for (const [index, panel] of panels.entries()) {
      const label = read(panel, 'label') ?? '';
      panel.flex = flex[index];
      panel.orientation = this.orientation;
      panel.isStacked = this.isStacked;
      panel.hasDivider = index < panels.length - 1;
      panel.hasKeyboardResizing = this.hasKeyboardResizing;
      panel.dividerLabel = this.dividerLabel.replaceAll('{label}', label);
    }

    this.describeDividers();
    this.observe(panels);
  }

  @Listen('zwePanelUpdate', { capture: true })
  onPanelUpdate({ target }: CustomEvent<void>) {
    // Panels inside a panel have their own parent.
    if (!this.isWriting && (target as Panel).parentElement === this.el) {
      this.update();
    }
  }

  @Listen('pointerdown')
  onPointerDown(event: PointerEvent) {
    const { divider, index } = this.dividerAt(event);

    if (!divider || event.button !== 0) {
      return;
    }

    const room = this.readRoom();
    const before = this.allSizes();
    const start = this.positionOf(event);
    const controller = new AbortController();
    const { signal } = controller;

    // Also gets the events outside the window and above an iframe.
    divider.setPointerCapture(event.pointerId);
    divider.classList.add(ACTIVE);

    divider.addEventListener(
      'pointermove',
      moved => {
        // Always counts from the start, so that panels get their room back when people move back.
        this.write(
          resizablePanelsLayoutService.resize(
            room,
            index,
            this.positionOf(moved) - start,
          ),
        );
      },
      { signal },
    );

    divider.addEventListener(
      'lostpointercapture',
      () => {
        controller.abort();
        divider.classList.remove(ACTIVE);
        this.emitChange(before);
      },
      { signal },
    );
  }

  /** Otherwise the divider gets the focus, and the next arrow key moves it. */
  @Listen('mousedown', { passive: false })
  onMouseDown(event: MouseEvent) {
    if (this.dividerAt(event).divider) {
      event.preventDefault();
    }
  }

  @Listen('dblclick')
  onDoubleClick(event: MouseEvent) {
    if (!this.dividerAt(event).divider) {
      return;
    }

    const before = this.allSizes();
    this.isWriting = true;

    for (const panel of this.panels()) {
      this.written.delete(panel);
      panel.size = this.original.get(panel);
    }

    this.isWriting = false;
    this.update();
    this.emitChange(before);
  }

  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    const { divider, index } = this.dividerAt(event);

    if (
      !this.hasKeyboardResizing ||
      !divider ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const isColumn = this.orientation === 'column';
    const step = this.isReversed() ? -STEP : STEP;

    const delta = {
      [isColumn ? 'ArrowUp' : 'ArrowLeft']: -step,
      [isColumn ? 'ArrowDown' : 'ArrowRight']: step,
      Home: Number.NEGATIVE_INFINITY,
      End: Number.POSITIVE_INFINITY,
    }[event.key];

    if (delta === undefined) {
      return;
    }

    event.preventDefault();
    const before = this.allSizes();
    this.write(
      resizablePanelsLayoutService.resize(this.readRoom(), index, delta),
    );
    this.emitChange(before);
  }

  render() {
    return (
      <Host>
        <div
          class={{
            panels: true,
            '--column': this.orientation === 'column',
            '--stacked': this.isStacked,
          }}
          style={this.dividerStyle()}
        >
          <slot onSlotchange={() => this.update()}></slot>

          <div class="probe"></div>
        </div>
      </Host>
    );
  }

  /**
   * The thickness of the line, how far the handle sticks out on both sides of it, and the length of the handle.
   * The browser rounds every edge to a pixel of the screen. With whole pixels between the edges, all of them round
   * the same way, so the handle looks the same everywhere and is always in the middle of the line.
   */
  private dividerStyle() {
    const snap = (size: number) =>
      `${Math.max(1, Math.round(size * this.pixelRatio)) / this.pixelRatio}px`;

    return {
      '--line-size': snap(LINE),
      '--handle-edge': snap(HANDLE_EDGE),
      '--handle-length': snap(HANDLE_LENGTH),
    };
  }

  /** Notices another zoom, or a window that moves to another display. */
  private watchPixels() {
    this.stopWatchingPixels?.();
    this.pixelRatio = window.devicePixelRatio || 1;
    const query = matchMedia(`(resolution: ${this.pixelRatio}dppx)`);
    const onChange = () => this.watchPixels();
    query.addEventListener('change', onChange);

    this.stopWatchingPixels = () =>
      query.removeEventListener('change', onChange);
  }

  private ownPanels() {
    return Array.from(this.el.children).filter(
      (child): child is Panel => child.localName === PANEL_TAG,
    );
  }

  /** Without the hidden ones. */
  private panels() {
    return this.ownPanels().filter(panel => !panel.hidden);
  }

  private allSizes() {
    return this.ownPanels().map(panel => sizeOf(panel) ?? '');
  }

  /** The divider that an event comes from, and the number of the panel before it. */
  private dividerAt(event: Event): { divider?: HTMLElement; index: number } {
    const [origin] = event.composedPath();
    const index = this.panels().indexOf(event.target as Panel);

    const divider =
      index >= 0 && !this.isStacked && origin instanceof HTMLElement
        ? origin.closest<HTMLElement>('.divider')
        : undefined;

    return { divider: divider ?? undefined, index };
  }

  /** Whether the first panel is on the right. */
  private isReversed() {
    return (
      this.orientation !== 'column' &&
      getComputedStyle(this.el).direction === 'rtl'
    );
  }

  /** Where the pointer is, in the direction of the panels. */
  private positionOf({ clientX, clientY }: PointerEvent) {
    if (this.orientation === 'column') {
      return clientY;
    }

    return this.isReversed() ? -clientX : clientX;
  }

  private readRoom(): PanelsRoom {
    const side = this.orientation === 'column' ? 'blockSize' : 'inlineSize';

    return {
      ...this.limits,
      // Without the divider, which is in the padding.
      sizes: this.panels().map(
        panel => Number.parseFloat(getComputedStyle(panel)[side]) || 0,
      ),
    };
  }

  private probe() {
    return this.el.shadowRoot?.querySelector<HTMLElement>('.probe');
  }

  private readLimits(panels: Panel[]) {
    const probe = this.probe();
    const side = this.orientation === 'column' ? 'blockSize' : 'inlineSize';

    const toPixels = (text: string | undefined, fallback: number) => {
      const size = resizablePanelsLayoutService.toCss(text);

      if (!probe || !size) {
        return fallback;
      }

      probe.style[side] = size;

      return Number.parseFloat(getComputedStyle(probe)[side]);
    };

    const mins = panels.map(panel => toPixels(panel.minSize, 0));

    // As in CSS, the smallest size wins.
    const maxs = panels.map((panel, index) =>
      Math.max(mins[index], toPixels(panel.maxSize, Number.POSITIVE_INFINITY)),
    );

    probe?.removeAttribute('style');

    return { mins, maxs };
  }

  private shouldStack() {
    const width = this.el.getBoundingClientRect().width;

    // No width means that the element is in a hidden part of the page.
    if (this.orientation === 'column' || !width) {
      return false;
    }

    const probe = this.probe();
    const divider = probe
      ? Number.parseFloat(getComputedStyle(probe).paddingInlineEnd)
      : 0;
    const { mins } = this.limits;

    const smallest = mins.reduce(
      (total, min) => total + min,
      divider * (mins.length - 1),
    );

    return width < this.stackBelow || width < Math.floor(smallest);
  }

  private observe(panels: Panel[]) {
    for (const element of [this.el, ...panels]) {
      if (!this.observed.has(element)) {
        this.observed.add(element);
        this.resizeObserver?.observe(element);
      }
    }
  }

  /** Tells the dividers where they are, for screen readers. */
  private describeDividers() {
    const room = this.readRoom();

    for (const [index, panel] of this.panels().entries()) {
      const range = resizablePanelsLayoutService.rangeOf(room, index);
      panel.dividerNow = range.now;
      panel.dividerMin = range.min;
      panel.dividerMax = range.max;
    }
  }

  /** Gives the panels these sizes in pixels. */
  private write(pixels: number[]) {
    const panels = this.panels();

    // The app can remove a panel while people drag.
    if (pixels.length !== panels.length) {
      return;
    }

    const sizes = resizablePanelsLayoutService.toSizes(
      pixels,
      panels.map(sizeOf),
    );

    const flex = resizablePanelsLayoutService.flexOf(sizes);
    this.isWriting = true;

    for (const [index, panel] of panels.entries()) {
      this.written.set(panel, sizes[index]);
      panel.size = sizes[index];
      panel.flex = flex[index];
    }

    this.isWriting = false;
  }

  private emitChange(before: string[]) {
    const sizes = this.allSizes();

    if (sizes.some((size, index) => size !== before[index])) {
      this.zweResize.emit({ sizes });
    }
  }
}
