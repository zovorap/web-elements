import { describe, expect, it } from 'vitest';
import { numberService } from '@components/input/number.service';

it.each([
  ['', true],
  ['-', true],
  ['12.', true],
  ['.5', true],
  ['-1.25', true],
  ['1.2.3', false],
  ['1-2', false],
  ['1e5', false],
  ['1,5', false],
  [' 1', false],
])('%s can be a number: %s', (text, result) => {
  expect(numberService.canBeNumber(text)).toBe(result);
});

it.each([
  ['-', ''],
  ['.', ''],
  ['12.', '12'],
  ['.5', '0.5'],
  ['-.5', '-0.5'],
  ['1.50', '1.50'],
])('%s means %s', (text, result) => {
  expect(numberService.toValue(text)).toBe(result);
});

it.each([
  ['5', 2, '5.00'],
  ['1.005', 2, '1.01'],
  ['1.004', 2, '1.00'],
  ['0.5', 0, '1'],
  ['9.999', 2, '10.00'],
  ['-1.555', 2, '-1.56'],
  ['-0.001', 2, '0.00'],
  ['007', 2, '7.00'],
  ['0.05', 2, '0.05'],
  ['12345678901234567890.12', 2, '12345678901234567890.12'],
  ['1e-7', 2, '0.00'],
  ['1e3', 0, '1000'],
  ['1e21', 0, '1000000000000000000000'],
  ['', 2, ''],
  ['abc', 2, ''],
  ['Infinity', 2, ''],
])('rounds %s to %s decimals: %s', (text, digits, result) => {
  expect(numberService.format(text, { min: digits, max: digits })).toBe(result);
});

it.each([
  ['5', 0, 2, '5'],
  ['5.5', 0, 2, '5.5'],
  ['5.50', 0, 2, '5.5'],
  ['5.555', 0, 2, '5.56'],
  ['4.999', 0, 2, '5'],
  ['100', 0, 2, '100'],
  ['100', 0, 0, '100'],
  ['-0.001', 0, 2, '0'],
  ['-1.10', 0, 2, '-1.1'],
  ['1e-7', 0, 10, '0.0000001'],
  ['5', 2, 4, '5.00'],
  ['5.125', 2, 4, '5.125'],
  ['5.12345', 2, 4, '5.1235'],
  ['', 0, 2, ''],
])('gives %s from %s to %s decimals: %s', (text, min, max, result) => {
  expect(numberService.format(text, { min, max })).toBe(result);
});

it.each([
  ['5', 1, 10, '5'],
  ['0', 1, 10, '1'],
  ['11', 1, 10, '10'],
  ['-5', 0, undefined, '0'],
  ['5', undefined, 0, '0'],
  ['', 1, 10, ''],
  ['5', 10, 1, '5'],
  ['5', Number.NaN, Number.NaN, '5'],
  // A limit with more decimals than the number may have
  ['6', undefined, 5.555, '5.55'],
  ['5.555', undefined, 5.555, '5.55'],
  ['5.553', undefined, 5.555, '5.55'],
  ['5', 5.551, undefined, '5.56'],
  ['5.551', 5.551, undefined, '5.56'],
  ['0', undefined, -5.555, '-5.56'],
  ['-5.555', undefined, -5.555, '-5.56'],
  ['-6', -5.555, undefined, '-5.55'],
  ['-5.555', -5.555, undefined, '-5.55'],
  ['1', 0, 0.001, '0'],
  // No number with two decimals is between these
  ['6', 5.551, 5.554, '6'],
])('limits %s to %s and %s: %s', (value, min, max, result) => {
  const decimals = { min: 0, max: 2 };
  expect(numberService.limit(value, { min, max, decimals })).toBe(result);
});

it('limits a number that JavaScript can not hold exactly', () => {
  expect(
    numberService.limit('9007199254740993', {
      max: 9007199254740992,
      decimals: { min: 2, max: 2 },
    }),
  ).toBe('9007199254740992.00');
});

describe('steps', () => {
  type Row = [
    value: string,
    direction: 1 | -1,
    settings: { step?: number; min?: number; max?: number },
    digits: number,
    result: string,
  ];

  it.each<Row>([
    // The size
    ['1', 1, {}, 2, '2.00'],
    ['1', -1, {}, 0, '0'],
    ['0', -1, {}, 0, '-1'],
    ['0.2', 1, { step: 0.1 }, 1, '0.3'],
    ['0.3', -1, { step: 0.1 }, 1, '0.2'],
    ['-0.1', 1, { step: 0.1 }, 1, '0.0'],
    ['1', 1, { step: 1e-7 }, 7, '1.0000001'],
    [
      '12345678901234567890.12',
      1,
      { step: 0.01 },
      2,
      '12345678901234567890.13',
    ],
    // Between two steps
    ['12.5', 1, {}, 2, '13.00'],
    ['12.5', -1, {}, 2, '12.00'],
    ['-12.5', 1, {}, 2, '-12.00'],
    ['-12.5', -1, {}, 2, '-13.00'],
    ['1.239', 1, { step: 0.01 }, 2, '1.24'],
    ['7', 1, { step: 5 }, 0, '10'],
    ['7', 1, { step: 5, min: 1 }, 0, '11'],
    ['7', -1, { step: 5, min: 1 }, 0, '6'],
    // The limits
    ['10', 1, { max: 10 }, 0, '10'],
    ['0', -1, { min: 0 }, 0, '0'],
    ['9', 1, { step: 3, min: 0, max: 10 }, 0, '9'],
    ['10', 1, { step: 3, min: 0, max: 10 }, 0, '10'],
    ['10', -1, { step: 3, min: 0, max: 10 }, 0, '9'],
    ['50', -1, { max: 10 }, 0, '10'],
    ['50', 1, { max: 10 }, 0, '50'],
    ['-50', 1, { min: 0 }, 0, '0'],
    ['5', 1, { min: 10, max: 1 }, 0, '5'],
    ['0', 1, { min: 0.5, max: 2.5 }, 0, '1'],
    ['2', 1, { min: 0.5, max: 2.5 }, 0, '2'],
    // Empty
    ['', 1, {}, 0, '1'],
    ['', -1, {}, 0, '-1'],
    ['', -1, { min: 0 }, 0, '0'],
    ['', 1, { min: 5 }, 0, '5'],
    ['', -1, { min: 5 }, 0, '5'],
    ['', 1, { max: -5 }, 0, '-5'],
    // A step that makes no sense, or that is too small to see
    ['1', 1, { step: 0 }, 0, '2'],
    ['1', 1, { step: -5 }, 0, '2'],
    ['1', 1, { step: Number.NaN, min: Number.NaN }, 0, '2'],
    ['1', 1, { step: 0.001 }, 2, '1.01'],
  ])(
    'from "%s" by %s with %o and %s decimals: %s',
    (value, direction, settings, fractionDigits, result) => {
      expect(
        numberService.step(value, direction, {
          ...settings,
          decimals: { min: fractionDigits, max: fractionDigits },
        }),
      ).toBe(result);
    },
  );

  it.each([
    ['0.5', 1, { step: 0.25 }, 0, '0.75'],
    ['0.75', 1, { step: 0.25 }, 0, '1'],
    ['1', -1, { step: 0.25 }, 0, '0.75'],
    ['9.5', 1, { max: 9.75, step: 0.25 }, 0, '9.75'],
    ['2', 1, { max: 2.555 }, 0, '2'],
    ['5.54', 1, { step: 0.01, max: 5.555 }, 0, '5.55'],
    ['5.55', 1, { step: 0.01, max: 5.555 }, 0, '5.55'],
    ['-5.54', -1, { step: 0.01, min: -5.555 }, 0, '-5.55'],
    ['-5.55', -1, { step: 0.01, min: -5.555 }, 0, '-5.55'],
    ['1', 1, { step: 0.5 }, 1, '1.5'],
    ['1.5', 1, { step: 0.5 }, 1, '2.0'],
  ] as const)(
    'from "%s" by %s with %o and %s to 2 decimals: %s',
    (value, direction, settings, min, result) => {
      expect(
        numberService.step(value, direction, {
          ...settings,
          decimals: { min, max: 2 },
        }),
      ).toBe(result);
    },
  );

  it('can need more decimals', () => {
    expect(numberService.fractionDigits(undefined, 0.125)).toBe(3);
    expect(numberService.fractionDigits(undefined, 1e-7)).toBe(7);
    expect(numberService.fractionDigits('JPY', 5)).toBe(0);
    expect(numberService.fractionDigits('EUR', 0.5)).toBe(2);
  });
});

it.each([
  ['nothing', {}, 2, 2],
  ['a fixed number', { fractionDigits: 1 }, 1, 1],
  ['a highest number', { maxFractionDigits: 3 }, 0, 3],
  ['both', { fractionDigits: 2, maxFractionDigits: 4 }, 2, 4],
  [
    'a highest number below the other',
    { fractionDigits: 2, maxFractionDigits: 1 },
    1,
    1,
  ],
  ['a currency', { currency: 'JPY' }, 0, 0],
  [
    'a currency and a highest number',
    { currency: 'EUR', maxFractionDigits: 4 },
    0,
    4,
  ],
  ['a step and a highest number', { step: 0.125, maxFractionDigits: 2 }, 0, 2],
  ['no limit', { maxFractionDigits: Number.POSITIVE_INFINITY }, 0, 100],
])('knows the decimals with %s', (_name, settings, min, max) => {
  expect(numberService.decimals(settings)).toEqual({ min, max });
});

describe('currencies', () => {
  it('shows a symbol, or the code of an unknown one', () => {
    expect(numberService.currencySymbol('EUR')).toBe('€');
    expect(numberService.currencySymbol('USD')).toBe('$');
    expect(numberService.currencySymbol('nonsense')).toBe('nonsense');
  });

  it('knows how many decimals they have', () => {
    expect(numberService.fractionDigits()).toBe(2);
    expect(numberService.fractionDigits('EUR')).toBe(2);
    expect(numberService.fractionDigits('JPY')).toBe(0);
    expect(numberService.fractionDigits('nonsense')).toBe(2);
  });
});
