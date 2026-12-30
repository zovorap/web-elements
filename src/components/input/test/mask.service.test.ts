import { describe, expect, it } from 'vitest';
import { maskService } from '@components/input/mask.service';

const formatted = (mask: string, text: string, letters?: string) => {
  const parsed = maskService.parse(mask, letters);

  return maskService.format(parsed, maskService.read(parsed, text));
};

/** Applies a change of the browser to a text. `|` is the caret after it. */
function edit(
  pattern: string,
  before: string,
  after: string,
  { isForward = false, placeholder = '_' } = {},
) {
  const mask = maskService.parse(pattern, undefined, placeholder);
  const caret = after.indexOf('|');

  const result = maskService.edit(mask, maskService.read(mask, before), {
    before,
    after: after.replace('|', ''),
    caret,
    isForward,
  });

  const text = maskService.show(mask, result.characters);

  return `${text.slice(0, result.caret)}|${text.slice(result.caret)}`;
}

describe('format', () => {
  it.each([
    ['99/99/9999', '12312024', '12/31/2024'],
    ['99/99/9999', '12/31/2024', '12/31/2024'],
    ['99/99/9999', '12/3', '12/3'],
    ['99/99/9999', 'x1y2', '12'],
    ['99/99/9999', '', ''],
    ['+1 (999) 999', '+1 (555) 123', '+1 (555) 123'],
    ['+1 (999) 999', '555123', '+1 (555) 123'],
    ['99%', '12', '12%'],
    ['aa-**', 'AB1c', 'AB-1c'],
    ['999-999? x999', '123456', '123-456'],
    ['999-999? x999', '1234567', '123-456 x7'],
    ['99?(9)', '123', '12(3)'],
    ['+4\\9 999', '123', '+49 123'],
    ['\\a9\\?', '5', 'a5?'],
    ['99\\\\99', '1234', '12\\34'],
  ])('%s with %s is %s', (mask, text, result) => {
    expect(formatted(mask, text)).toBe(result);
  });

  it('takes other letters', () => {
    expect(formatted('a-a', 'éß', '\\p{L}|[é ß]')).toBe('é-ß');
    expect(formatted('a-a', 'xy', '[A-F]')).toBe('');
  });

  it('keeps gaps in a text', () => {
    expect(formatted('99/99/9999', '12/__/2024')).toBe('12/__/2024');
  });
});

describe('edit', () => {
  it.each([
    ['types the first character', '__/__', '1|__/__', '1|_/__'],
    ['skips a fixed character', '1_/__', '12|_/__', '12/|__'],
    ['inserts before others', '12/3_', '9|12/3_', '9|1/23'],
    ['ignores what does not fit', '1_/__', '1x|_/__', '1|_/__'],
    ['pastes a whole text', '__/__', '12/34|__/__', '12/34|'],
    ['is filled in by the browser', '__/__', '1234|', '12/34|'],
    ['replaces a selection', '12/34', '5|/34', '5|3/4_'],
    ['deletes a character', '12/34', '12/3|', '12/3|_'],
    ['moves the rest when it deletes', '12/34', '|2/34', '|23/4_'],
    ['deletes over a fixed character', '12/34', '12|34', '1|3/4_'],
    ['deletes everything', '12/34', '|', '|__/__'],
  ])('%s', (_name, before, after, result) => {
    expect(edit('99/99', before, after)).toBe(result);
  });

  it('deletes forward over a fixed character', () => {
    expect(edit('99/99', '12/34', '12|34', { isForward: true })).toBe('12/|4_');
  });

  it('shows a placeholder for each position', () => {
    expect(
      edit('99/99/9999', 'dd/mm/yyyy', '3|dd/mm/yyyy', {
        placeholder: 'dd/mm/yyyy',
      }),
    ).toBe('3|d/mm/yyyy');
  });
});

describe('finish', () => {
  const finished = (pattern: string, text: string, placeholder?: string) => {
    const mask = maskService.parse(pattern, undefined, placeholder);
    const characters = maskService.finish(mask, maskService.read(mask, text));

    return maskService.format(mask, characters);
  };

  it.each([
    ['99:99', '12:3', '_', ''],
    ['99:99', '12:34', '_', '12:34'],
    ['99:99', '12', '0', '12:00'],
    ['99:99', '', '0', ''],
    ['99?99', '12', '0', '12'],
  ])(
    '%s with %s and placeholder %s is %s',
    (mask, text, placeholder, result) => {
      expect(finished(mask, text, placeholder)).toBe(result);
    },
  );
});

it('knows masks with only digits', () => {
  expect(maskService.isNumeric(maskService.parse('99/99'))).toBe(true);
  expect(maskService.isNumeric(maskService.parse('99-a'))).toBe(false);
  expect(maskService.isNumeric(maskService.parse('**'))).toBe(false);
});
