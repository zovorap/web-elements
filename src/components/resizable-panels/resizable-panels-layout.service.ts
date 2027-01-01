import type { DividerRange, PanelsRoom } from './resizable-panels-layout.model';

const round = (value: number, decimals: number) =>
  Number(value.toFixed(decimals));

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

const isValid = (size?: string): size is string =>
  !!size && CSS.supports('inline-size', size);

/** A number without a unit is in pixels. Undefined for anything that is not a size. */
const toCssSize = (size?: string) => {
  const text = String(size ?? '').trim();
  const css = /^(\d+\.?\d*|\.\d+)$/.test(text) ? `${text}px` : text;

  return isValid(css) ? css : undefined;
};

/** Whether a panel keeps its size when the room changes. The others share what is left. */
const isFixed = (size?: string) => !!size && !size.endsWith('%');

/** Calculates the sizes of panels. Only for `zwe-resizable-panels`, not for apps. */
class ResizablePanelsLayoutService {
  /** What to use in CSS for a size that an app sets. A number without a unit is in pixels. */
  toCss(size?: string): string | undefined {
    return toCssSize(size);
  }

  /** The CSS `flex` of each panel. Percentages are shares of what the fixed panels leave. */
  flexOf(texts: (string | undefined)[]): string[] {
    const sizes = texts.map(toCssSize);

    const shares = sizes.map(size =>
      size && !isFixed(size) ? Number.parseFloat(size) : undefined,
    );

    const known = shares.filter(share => share !== undefined);
    const unknown = sizes.filter(size => !size).length;
    const left = 100 - sum(known);
    // Without anything left, a panel with no size gets as much as the others on average.
    const rest = left > 0 ? left / unknown : sum(known) / known.length;
    const isAllFixed = sizes.every(isFixed);

    return sizes.map((size, index) => {
      // Something has to fill the room.
      if (isAllFixed && index === sizes.length - 1) {
        return '1 1 0px';
      }

      return isFixed(size) ? `0 1 ${size}` : `${shares[index] ?? rest} 1 0px`;
    });
  }

  /**
   * The sizes after the divider behind panel `index` moves. A panel that can't get any smaller or larger passes the
   * rest on to the one behind it.
   */
  resize(
    { sizes, mins, maxs }: PanelsRoom,
    index: number,
    delta: number,
  ): number[] {
    const before = sizes.map((_, i) => index - i).filter(i => i >= 0);
    const after = sizes.map((_, i) => index + 1 + i).filter(i => i in sizes);
    const [growing, shrinking] = delta > 0 ? [before, after] : [after, before];
    const canGrow = (i: number) => Math.max(0, maxs[i] - sizes[i]);
    const canShrink = (i: number) => Math.max(0, sizes[i] - mins[i]);

    const distance = Math.min(
      Math.abs(delta),
      sum(growing.map(canGrow)),
      sum(shrinking.map(canShrink)),
    );

    const result = [...sizes];
    let toGrow = distance;
    let toShrink = distance;

    // The closest panels come first.
    for (const i of growing) {
      const part = Math.min(toGrow, canGrow(i));
      result[i] += part;
      toGrow -= part;
    }

    for (const i of shrinking) {
      const part = Math.min(toShrink, canShrink(i));
      result[i] -= part;
      toShrink -= part;
    }

    return result;
  }

  /** What to put in the `size` of each panel. Fixed panels stay fixed, and the others keep their share. */
  toSizes(pixels: number[], texts: (string | undefined)[]): string[] {
    const sizes = texts.map(toCssSize);
    const shared = sum(pixels.filter((_, index) => !isFixed(sizes[index])));

    return pixels.map((size, index) =>
      isFixed(sizes[index])
        ? `${round(size, 2)}px`
        : `${round(shared && (size / shared) * 100, 3)}%`,
    );
  }

  /** What screen readers announce for the divider behind panel `index`. */
  rangeOf(room: PanelsRoom, index: number): DividerRange {
    const total = sum(room.sizes) || 1;

    const position = (sizes: number[]) =>
      Math.round((sum(sizes.slice(0, index + 1)) / total) * 100);

    return {
      now: position(room.sizes),
      min: position(this.resize(room, index, Number.NEGATIVE_INFINITY)),
      max: position(this.resize(room, index, Number.POSITIVE_INFINITY)),
    };
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const resizablePanelsLayoutService = new ResizablePanelsLayoutService();
export type { ResizablePanelsLayoutService };
