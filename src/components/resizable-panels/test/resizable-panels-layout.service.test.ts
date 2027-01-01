import { describe, expect, it } from 'vitest';
import { resizablePanelsLayoutService as service } from '@components/resizable-panels/resizable-panels-layout.service';

const room = (sizes: number[], min = 50, max = Number.POSITIVE_INFINITY) => ({
  sizes,
  mins: sizes.map(() => min),
  maxs: sizes.map(() => max),
});

describe('flexOf', () => {
  it.each([
    ['equal shares', [undefined, undefined], ['50 1 0px', '50 1 0px']],
    ['percentages', ['60%', '40%'], ['60 1 0px', '40 1 0px']],
    [
      'what is left',
      ['40%', undefined, undefined],
      ['40 1 0px', '30 1 0px', '30 1 0px'],
    ],
    ['a fixed size', ['200px', undefined], ['0 1 200px', '100 1 0px']],
    ['only fixed sizes', ['200px', '9rem'], ['0 1 200px', '1 1 0px']],
    ['nothing left', ['100%', '100%', ''], Array(3).fill('100 1 0px')],
    ['a size without a unit', ['300', undefined], ['0 1 300px', '100 1 0px']],
    ['something invalid', ['wide', '300 px'], ['50 1 0px', '50 1 0px']],
    ['no panels', [], []],
  ])('handles %s', (_, sizes, expected) => {
    expect(service.flexOf(sizes)).toEqual(expected);
  });
});

describe('resize', () => {
  it.each([
    ['moves a divider', 0, 30, [130, 70, 100]],
    ['moves it back', 1, -30, [100, 70, 130]],
    ['pushes the panel behind it', 0, 80, [180, 50, 70]],
    ['pushes the other way', 1, -80, [70, 50, 180]],
    ['stops at the smallest sizes', 0, 500, [200, 50, 50]],
    ['goes as far as it can', 1, Number.NEGATIVE_INFINITY, [50, 50, 200]],
  ])('%s', (_, index, delta, expected) => {
    expect(service.resize(room([100, 100, 100]), index, delta)).toEqual(
      expected,
    );
  });

  it('stops at the largest sizes, after giving the rest to the next panel', () => {
    expect(service.resize(room([100, 100, 300], 50, 120), 1, 999)).toEqual([
      120, 120, 260,
    ]);
  });

  it('never makes a panel smaller that is too small already', () => {
    expect(service.resize(room([100, 30]), 0, 20)).toEqual([100, 30]);
  });
});

describe('toSizes', () => {
  it('keeps fixed panels fixed, and gives the others their share', () => {
    expect(
      service.toSizes([200.123, 300, 100], ['10rem', '50%', undefined]),
    ).toEqual(['200.12px', '75%', '25%']);
  });
});

describe('rangeOf', () => {
  it('tells where a divider is and can go, in percent', () => {
    expect(service.rangeOf(room([100, 100, 200]), 0)).toEqual({
      now: 25,
      min: 13,
      max: 75,
    });
  });
});
