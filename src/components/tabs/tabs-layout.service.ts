import type { TabsFit, TabsSpace } from './tabs-layout.model';

/** Browsers round widths, so half a pixel too much still fits. */
const TOLERANCE = 0.5;

/** Decides which tabs fit next to each other. Only for `zwe-tabs`, not for apps. */
class TabsLayoutService {
  /** The same sizes always give the same answer, also when `pinned` is the one from the last answer. */
  fit(space: TabsSpace): TabsFit {
    const { widths, available, moreWidth, active, pinned } = space;
    const total = widths.reduce((sum, width) => sum + width, 0);

    if (total <= available + TOLERANCE) {
      return { shown: new Set(widths.keys()), pinned: -1, isCutOff: false };
    }

    const room = available - moreWidth + TOLERANCE;
    let shown = this.fill(widths, room, pinned);

    if (!shown.has(active)) {
      shown = this.fill(widths, room, active);
    }

    const last = Math.max(...shown);

    return {
      shown,
      pinned: last < shown.size ? -1 : last,
      isCutOff: shown.size === 1 && widths[last] > room,
    };
  }

  /** Keeps room for one tab, and fills the rest with the first ones, in their order. */
  private fill(widths: number[], room: number, kept: number) {
    if (!(kept in widths)) {
      return new Set<number>();
    }

    const shown = new Set([kept]);
    let left = room - widths[kept];

    for (const [index, width] of widths.entries()) {
      if (index === kept) {
        continue;
      }

      if (width > left) {
        break;
      }

      shown.add(index);
      left -= width;
    }

    return shown;
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const tabsLayoutService = new TabsLayoutService();
export type { TabsLayoutService };
