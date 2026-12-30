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
  expect(numberService.format(text, digits)).toBe(result);
});

it.each([
  ['5', 1, 10, '5'],
  ['0', 1, 10, '1'],
  ['11', 1, 10, '10'],
  ['-5', 0, undefined, '0'],
  ['5', undefined, 0, '0'],
  ['', 1, 10, ''],
])('limits %s to %s and %s: %s', (value, min, max, result) => {
  expect(numberService.limit(value, min, max)).toBe(result);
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
        numberService.step(value, direction, { ...settings, fractionDigits }),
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
