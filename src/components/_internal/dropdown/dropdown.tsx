import { type FunctionalComponent, h } from '@stencil/core';
import type { CheckedAmount } from '@models/checkbox-group.model';
import type { DropdownItem } from '@models/dropdown.model';

/** How far each key moves in the menu. */
const STEPS: Record<string, number> = {
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: 10,
  PageUp: -10,
  Home: Number.NEGATIVE_INFINITY,
  End: Number.POSITIVE_INFINITY,
};

export const isMovingKey = (key: string) => key in STEPS;

const enabledIndexes = (items: DropdownItem[]) =>
  [...items.keys()].filter(index => !items[index].isDisabled);

/** The line that a key goes to, without the disabled ones. Returns -1 if there is none. */
export function indexAfterKey(
  items: DropdownItem[],
  activeIndex: number,
  key: string,
) {
  const indexes = enabledIndexes(items);
  const wanted = indexes.indexOf(activeIndex) + (STEPS[key] ?? 0);

  return indexes[Math.max(0, Math.min(wanted, indexes.length - 1))] ?? -1;
}

/** The next line that starts with what people typed, or -1. The same letter again goes to the one after it. */
export function indexOfText(
  items: DropdownItem[],
  activeIndex: number,
  text: string,
) {
  const letters = [...text.toLocaleLowerCase()];
  const isRepeated = letters.every(letter => letter === letters[0]);
  const search = isRepeated ? letters[0] : letters.join('');
  const start = isRepeated ? activeIndex + 1 : Math.max(activeIndex, 0);
  const indexes = enabledIndexes(items);

  const inOrder = [
    ...indexes.filter(index => index >= start),
    ...indexes.filter(index => index < start),
  ];

  return (
    inOrder.find(index =>
      items[index].label.trim().toLocaleLowerCase().startsWith(search),
    ) ?? -1
  );
}

/** What `aria-activedescendant` needs, on the element with the focus. */
export const activeId = (activeIndex: number) =>
  activeIndex < 0 ? undefined : `option-${activeIndex}`;

/** Scrolls only the list. The browser's own `scrollIntoView` could move the page too. */
export function scrollToActive(menu: HTMLElement, activeIndex: number) {
  const list = menu.querySelector<HTMLElement>('#list');
  const option = menu.querySelector<HTMLElement>(`#option-${activeIndex}`);

  if (!list || !option) {
    return;
  }

  const outer = list.getBoundingClientRect();
  const inner = option.getBoundingClientRect();

  if (activeIndex === 0) {
    // Also shows the heading above it.
    list.scrollTop = 0;
  } else if (inner.top < outer.top) {
    list.scrollTop -= outer.top - inner.top;
  } else if (inner.bottom > outer.bottom) {
    list.scrollTop += inner.bottom - outer.bottom;
  }
}

type DropdownMenuProps = {
  isOpen: boolean;
  items: DropdownItem[];
  activeIndex: number;
  /** What screen readers call the list. */
  label?: string;
  /** What to show without any items. */
  emptyLabel: string;
  /** Gives every line a box to check, because people can choose several. */
  isMultiple?: boolean;
  /** Whether a line is selected. `some` is for a line that stands for several others. */
  stateOf: (index: number) => CheckedAmount;
  onActivate: (index: number) => void;
  onChoose: (index: number) => void;
};

/**
 * A list that opens at a field, such as the options of a select. The children go above the list.
 * Open and close it with `dropdownService`, after rendering it.
 *
 * Not an element of its own, so that only our elements can use it.
 */
export const DropdownMenu: FunctionalComponent<DropdownMenuProps> = (
  props,
  children,
) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: the handler only keeps the focus where it is
  <div
    id="menu"
    part="menu"
    class="menu"
    popover="manual"
    // Keeps the focus in the field, except when people click on something to type in.
    onMouseDown={event => {
      if (!(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
      }
    }}
  >
    {props.isOpen && children}

    {props.isOpen && (
      <div
        id="list"
        class="list"
        role="listbox"
        aria-label={props.label || undefined}
        aria-multiselectable={props.isMultiple ? 'true' : undefined}
      >
        {renderGroups(props)}
      </div>
    )}

    {/* Always there, because screen readers only announce changes in something that they already know. */}
    <div class="empty" role="status">
      {props.isOpen && !props.items.length && props.emptyLabel}
    </div>
  </div>
);

function renderGroups(props: DropdownMenuProps) {
  const groups: { label?: string; indexes: number[] }[] = [];

  for (const [index, { group }] of props.items.entries()) {
    const last = groups.at(-1);

    if (last && last.label === group) {
      last.indexes.push(index);
    } else {
      groups.push({ label: group, indexes: [index] });
    }
  }

  return groups.map(({ label, indexes }) => {
    const options = indexes.map(index => renderOption(props, index));

    return label === undefined ? (
      options
    ) : (
      // biome-ignore lint/a11y/useSemanticElements: a fieldset can't be in a listbox
      <div role="group" aria-label={label}>
        <div part="group-label" class="group-label" aria-hidden="true">
          {label}
        </div>

        {options}
      </div>
    );
  });
}

function renderOption(
  { items, activeIndex, isMultiple, ...props }: DropdownMenuProps,
  index: number,
) {
  const { label, group, isDisabled, isSelectAll } = items[index];
  const state = props.stateOf(index);

  return (
    // biome-ignore lint/a11y/useFocusableInteractive: the focus stays in the field, which points to the active option
    <div
      id={`option-${index}`}
      part="option"
      class={{
        option: true,
        '--active': index === activeIndex,
        '--selected': state === 'all',
        '--disabled': isDisabled,
        '--grouped': group !== undefined,
        '--select-all': !!isSelectAll,
      }}
      role="option"
      aria-selected={state === 'all' ? 'true' : 'false'}
      aria-disabled={isDisabled ? 'true' : undefined}
      onMouseMove={() =>
        !isDisabled && index !== activeIndex && props.onActivate(index)
      }
      onClick={() => !isDisabled && props.onChoose(index)}
    >
      {isMultiple && (
        <span class={{ check: true, [`--${state}`]: true }}>
          {state === 'all' && <zwe-icon name="check"></zwe-icon>}
        </span>
      )}

      <span class="option-label">{label}</span>

      {!isMultiple && state === 'all' && <zwe-icon name="check"></zwe-icon>}
    </div>
  );
}
