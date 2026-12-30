import { describe, expect, it } from 'vitest';
import { tabsLayoutService } from '@components/tabs/tabs-layout.service';

const WIDTHS = [100, 100, 100, 100, 100];

const fitTabs = (
  available: number,
  active = 0,
  pinned = -1,
  widths = WIDTHS,
) => {
  const result = tabsLayoutService.fit({
    widths,
    available,
    moreWidth: 50,
    active,
    pinned,
  });

  return { ...result, shown: [...result.shown].sort() };
};

describe('which tabs fit', () => {
  it('shows all of them without room for the button, if they fit', () => {
    expect(fitTabs(500)).toEqual({
      shown: [0, 1, 2, 3, 4],
      pinned: -1,
      isCutOff: false,
    });
  });

  it('keeps room for the button as soon as one does not fit', () => {
    expect(fitTabs(499).shown).toEqual([0, 1, 2, 3]);
    expect(fitTabs(449).shown).toEqual([0, 1, 2]);
  });

  it('gives the open tab the last place', () => {
    expect(fitTabs(350, 4)).toEqual({
      shown: [0, 1, 4],
      pinned: 4,
      isCutOff: false,
    });
  });

  it('keeps that place when an earlier tab opens', () => {
    expect(fitTabs(350, 1, 4).shown).toEqual([0, 1, 4]);
  });

  it('gives it up when the open tab needs the room', () => {
    expect(fitTabs(250, 1, 4)).toEqual({
      shown: [0, 1],
      pinned: -1,
      isCutOff: false,
    });
  });

  it('does not show a short tab before a long one that does not fit', () => {
    expect(fitTabs(250, 0, -1, [100, 300, 20]).shown).toEqual([0]);
  });

  it('cuts off the open tab when nothing else is left', () => {
    expect(fitTabs(120, 3)).toEqual({ shown: [3], pinned: 3, isCutOff: true });
  });

  it('handles no tabs', () => {
    expect(fitTabs(100, -1, -1, []).shown).toEqual([]);
  });

  it('never changes its answer for the same sizes', () => {
    for (let available = 60; available <= 520; available += 7) {
      for (let active = 0; active < 5; active++) {
        for (let pinned = -1; pinned < 5; pinned++) {
          const first = fitTabs(available, active, pinned);

          expect(first.shown).toContain(active);
          expect(fitTabs(available, active, first.pinned)).toEqual(first);
        }
      }
    }
  });
});
