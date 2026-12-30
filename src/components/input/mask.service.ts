import type {
  Mask,
  MaskCharacters,
  MaskEdit,
  MaskPosition,
} from './mask.model';

const LETTERS = '[A-Za-z]';
const DIGITS = '[0-9]';

/** Fits what people type into a mask such as `99/99/9999`. Only for `zwe-input`, not for apps. It keeps no state. */
class MaskService {
  /**
   * Reads a mask: `9` is a digit, `a` a letter, `*` either of them, and everything after `?` is optional.
   * A backslash makes the next character a fixed one. `placeholder` is one character for all positions,
   * or one for each.
   */
  parse(mask: string, letters = LETTERS, placeholder = '_'): Mask {
    const patterns = new Map([
      ['9', new RegExp(`^(?:${DIGITS})$`)],
      ['a', new RegExp(`^(?:${letters})$`)],
      ['*', new RegExp(`^(?:${letters}|${DIGITS})$`)],
    ]);

    const positions: MaskPosition[] = [];
    let requiredLength: number | undefined;
    let isEscaped = false;

    for (const character of mask) {
      if (character === '\\' && !isEscaped) {
        isEscaped = true;
        continue;
      }

      if (character === '?' && !isEscaped) {
        requiredLength ??= positions.length;
        continue;
      }

      const pattern = isEscaped ? undefined : patterns.get(character);

      positions.push({
        pattern,
        fixed: pattern ? undefined : character,
        placeholder: placeholder[positions.length] ?? placeholder[0] ?? '_',
      });

      isEscaped = false;
    }

    return { positions, requiredLength: requiredLength ?? positions.length };
  }

  /** Whether only digits can be typed, so that phones can show their number keys. */
  isNumeric({ positions }: Mask): boolean {
    return positions.every(
      ({ pattern }) => !pattern || (pattern.test('0') && !pattern.test('a')),
    );
  }

  /** Takes the characters out of a text, with or without the fixed ones. */
  read(mask: Mask, text: string): MaskCharacters {
    const characters: MaskCharacters = mask.positions.map(() => undefined);
    this.insert(mask, characters, text, 0);

    return characters;
  }

  /** Works out what the browser's change means for the mask, and where the caret goes. */
  edit(
    mask: Mask,
    current: MaskCharacters,
    { before, after, caret, isForward }: MaskEdit,
  ): { characters: MaskCharacters; caret: number } {
    const characters = [...current];

    if (before === after) {
      return { characters, caret };
    }

    const tail = after.slice(caret);
    let start = 0;
    let end = before.length;

    // Only the part before the caret can have changed. The rest is still the end of the old text.
    if (before.endsWith(tail)) {
      end -= tail.length;

      while (start < Math.min(caret, end) && before[start] === after[start]) {
        start++;
      }
    }

    const inserted = after.slice(start, caret);

    if (!inserted && !this.hasRoom(mask, start, end)) {
      // Deleted only fixed characters, so the next one in that direction goes instead.
      const position = isForward
        ? this.next(mask, end)
        : this.previous(mask, start);

      if (position < 0 || position >= mask.positions.length) {
        return { characters, caret: this.next(mask, 0) };
      }

      start = position;
      end = position + 1;
    }

    this.remove(mask, characters, start, end);

    return {
      characters,
      caret: inserted
        ? this.insert(mask, characters, inserted, start)
        : this.next(mask, start),
    };
  }

  /** The whole mask with what is typed, for while people are typing. */
  show({ positions }: Mask, characters: MaskCharacters): string {
    return this.textUntil(positions, characters, positions.length);
  }

  /** What is typed, with the fixed characters but without the empty end. */
  format(mask: Mask, characters: MaskCharacters): string {
    const { positions, requiredLength } = mask;
    let end = characters.length;

    while (end > 0 && characters[end - 1] === undefined) {
      end--;
    }

    if (end === 0) {
      return '';
    }

    if (this.isComplete(mask, characters)) {
      // The fixed characters at the end belong to it too, such as the % of 99%.
      end = this.isFilled(positions, characters)
        ? positions.length
        : Math.max(end, requiredLength);
    }

    return this.textUntil(positions, characters, end);
  }

  /** Whether everything is typed that is not optional. */
  isComplete(
    { positions, requiredLength }: Mask,
    characters: MaskCharacters,
  ): boolean {
    return (
      characters.some(character => character !== undefined) &&
      this.isFilled(positions.slice(0, requiredLength), characters)
    );
  }

  /** What stays when people are done: placeholders that fit count as typed, and an incomplete text goes. */
  finish(mask: Mask, characters: MaskCharacters): MaskCharacters {
    if (characters.every(character => character === undefined)) {
      return characters;
    }

    const filled = mask.positions.map(
      ({ pattern, placeholder }, i) =>
        characters[i] ??
        (i < mask.requiredLength && pattern?.test(placeholder)
          ? placeholder
          : undefined),
    );

    return this.isComplete(mask, filled) ? filled : this.read(mask, '');
  }

  /** Where the first character is missing, or the end of the mask. */
  firstEmpty({ positions }: Mask, characters: MaskCharacters): number {
    const index = positions.findIndex(
      ({ pattern }, i) => pattern && characters[i] === undefined,
    );

    return index < 0 ? positions.length : index;
  }

  private isFilled(positions: MaskPosition[], characters: MaskCharacters) {
    return positions.every(
      ({ pattern }, i) => !pattern || characters[i] !== undefined,
    );
  }

  private textUntil(
    positions: MaskPosition[],
    characters: MaskCharacters,
    end: number,
  ) {
    return positions
      .slice(0, end)
      .map(({ fixed, placeholder }, i) => fixed ?? characters[i] ?? placeholder)
      .join('');
  }

  private fits({ positions }: Mask, position: number, character?: string) {
    return (
      character !== undefined && !!positions[position]?.pattern?.test(character)
    );
  }

  private hasRoom({ positions }: Mask, start: number, end: number) {
    return positions.slice(start, end).some(({ pattern }) => pattern);
  }

  /** The first position from here on that people can type at, or the end of the mask. */
  private next({ positions }: Mask, from: number) {
    let position = from;

    while (position < positions.length && !positions[position].pattern) {
      position++;
    }

    return position;
  }

  /** The last position before this one that people can type at, or -1. */
  private previous({ positions }: Mask, before: number) {
    let position = before - 1;

    while (position >= 0 && !positions[position].pattern) {
      position--;
    }

    return position;
  }

  /** Types a text from a position on, and returns where the caret is then. */
  private insert(
    mask: Mask,
    characters: MaskCharacters,
    text: string,
    from: number,
  ) {
    const { positions } = mask;
    const typed = [...text];
    let caret = from;

    for (const character of typed) {
      const position = this.next(mask, caret);

      const fixed = positions.findIndex(
        (other, i) => i >= caret && i < position && other.fixed === character,
      );

      if (fixed >= 0) {
        caret = fixed + 1;
      } else if (this.fits(mask, position, character)) {
        this.push(mask, characters, position, character);
        caret = position + 1;
      } else if (
        // A pasted text can have gaps.
        typed.length > 1 &&
        positions[position]?.placeholder === character
      ) {
        caret = position + 1;
      }
    }

    return this.next(mask, caret);
  }

  /** Puts a character at a position, and moves the ones after it to the end as far as they fit. */
  private push(
    mask: Mask,
    characters: MaskCharacters,
    from: number,
    character: string,
  ) {
    let position = from;
    let moving: string | undefined = character;

    while (this.fits(mask, position, moving)) {
      const replaced: string | undefined = characters[position];
      characters[position] = moving;
      moving = replaced;
      position = this.next(mask, position + 1);
    }
  }

  /** Empties the positions from start to end, and moves the characters after them there as far as they fit. */
  private remove(
    mask: Mask,
    characters: MaskCharacters,
    start: number,
    end: number,
  ) {
    characters.fill(undefined, start, end);

    let to = this.next(mask, start);
    let from = this.next(mask, end);

    while (to < from && this.fits(mask, to, characters[from])) {
      characters[to] = characters[from];
      characters[from] = undefined;
      to = this.next(mask, to + 1);
      from = this.next(mask, from + 1);
    }
  }
}

/** The only instance. The class itself is exported as a type, so nobody can make a second one. */
export const maskService = new MaskService();
export type { MaskService };
