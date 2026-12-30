import { type FunctionalComponent, h } from '@stencil/core';
import type { CheckedAmount } from '@models/checkbox-group.model';
import type {
  SelectElement,
  SelectItem,
  SelectOption,
  SelectOptionGroup,
} from '@models/select.model';
import { dropdownService } from '@services/dropdown.service';
import {
  DropdownMenu,
  activeId,
  indexAfterKey,
  indexOfText,
  isMovingKey,
  scrollToActive,
} from '@components/_internal/dropdown/dropdown';
import { Field, isOff } from '@components/_internal/field/field';
import { hasErrors, isLeaving, onLeave } from '@utils/form-errors';

const LABEL_SLOT = 'label';

/** The attributes of the tags inside a select that change its options. */
export const OPTION_ATTRIBUTES = [
  ...['value', 'label', 'disabled', 'hidden', 'selected'],
];

const find = <T extends HTMLElement>({ el }: SelectElement, selector: string) =>
  el.shadowRoot?.querySelector<T>(selector) ?? undefined;

export const controlOf = (field: SelectElement) => find(field, '#control');

export const hasLabelSlot = (el: HTMLElement) =>
  !!el.querySelector(`:scope > [slot="${LABEL_SLOT}"]`);

const toItem = (option: SelectOption, group?: SelectOptionGroup) => ({
  value: option.value,
  label: option.label ?? option.value,
  group: group?.label,
  isDisabled: !!(option.isDisabled || group?.isDisabled),
});

/** The option tags inside the element, without the hidden ones. The element itself can be in a hidden part of the page. */
const optionTags = (el: HTMLElement) =>
  Array.from(el.querySelectorAll('option')).filter(
    option => !option.hidden && !option.closest('optgroup')?.hidden,
  );

/** All options: the ones from code, or else the tags inside the element. */
export function readItems({ el, options }: SelectElement): SelectItem[] {
  if (options) {
    return options.flatMap(option =>
      'options' in option
        ? option.options.map(each => toItem(each, option))
        : [toItem(option)],
    );
  }

  return optionTags(el).map(option => {
    const group = option.closest('optgroup');

    return {
      value: option.value,
      label: option.label,
      group: group?.label,
      isDisabled: option.disabled || !!group?.disabled,
    };
  });
}

/** The values of the tags with a `selected` attribute. */
export const markedValues = (el: HTMLElement) =>
  optionTags(el)
    .filter(option => option.defaultSelected)
    .map(option => option.value);

/** What the menu shows: the options that fit the filter, below the line that selects all of them. */
export function shownItems(field: SelectElement): SelectItem[] {
  const text = field.filter.trim().toLocaleLowerCase();

  const items = field.items.filter(({ label }) =>
    label.toLocaleLowerCase().includes(text),
  );

  if (!field.selectAllLabel || !items.length) {
    return items;
  }

  const selectAll = {
    value: '',
    label: field.selectAllLabel,
    isDisabled: items.every(({ isDisabled }) => isDisabled),
    isSelectAll: true,
  };

  return [selectAll, ...items];
}

function stateOf(
  field: SelectElement,
  item: SelectItem,
  shown: SelectItem[],
): CheckedAmount {
  if (!item.isSelectAll) {
    return field.isSelected(item) ? 'all' : 'none';
  }

  const options = shown.filter(each => !each.isSelectAll && !each.isDisabled);
  const selected = options.filter(each => field.isSelected(each));

  if (!selected.length) {
    return 'none';
  }

  return selected.length < options.length ? 'some' : 'all';
}

export function openMenu(field: SelectElement) {
  if (field.isOpen || isOff(field)) {
    return;
  }

  const shown = shownItems(field);

  const selected = shown.findIndex(
    item => !item.isSelectAll && !item.isDisabled && field.isSelected(item),
  );

  field.isOpen = true;
  field.activeIndex =
    selected < 0 ? indexAfterKey(shown, -1, 'Home') : selected;
}

/** Hides the menu right away, so that a Tab key doesn't stop in it. */
export function closeMenu(field: SelectElement) {
  const menu = find(field, '#menu');

  if (menu?.contains(field.el.shadowRoot?.activeElement ?? null)) {
    controlOf(field)?.focus();
  }

  field.isOpen = false;
  field.filter = '';
  field.activeIndex = -1;

  if (menu) {
    dropdownService.close(menu);
  }
}

/** Shows the menu once its lines are there. Every select calls this after it renders. */
export function syncMenu(field: SelectElement) {
  const menu = find(field, '#menu');
  const box = find(field, '.box');

  if (!field.isOpen || !menu || !box || menu.matches(':popover-open')) {
    return;
  }

  dropdownService.open(box, menu, () => closeMenu(field));
  scrollToActive(menu, field.activeIndex);
  find(field, '#filter')?.focus();
}

/** Closes the menu and shows what is wrong when people leave the field. */
export function onSelectLeave(field: SelectElement, event: FocusEvent) {
  if (field.isOpen && isLeaving(field, event)) {
    closeMenu(field);
  }

  onLeave(field, event);
}

function activate(field: SelectElement, index: number) {
  if (index < 0) {
    return;
  }

  field.activeIndex = index;
  const menu = find(field, '#menu');

  if (menu) {
    scrollToActive(menu, index);
  }
}

function choose(field: SelectElement, index: number) {
  const shown = shownItems(field);
  const item = shown[index];

  if (!item || item.isDisabled) {
    return;
  }

  field.choose(item, shown);

  if (field.isMultiple) {
    field.activeIndex = index;
  } else {
    closeMenu(field);
  }
}

function setFilter(field: SelectElement, text: string) {
  field.filter = text;

  // The first option, because "select all" is rarely what people look for.
  field.activeIndex = shownItems(field).findIndex(
    item => !item.isSelectAll && !item.isDisabled,
  );

  const list = find(field, '#list');

  if (list) {
    list.scrollTop = 0;
  }
}

/** Finds an option by its first letters, or adds them to the filter, which only gets the focus after the next render. */
function onLetter(field: SelectElement, letter: string) {
  openMenu(field);

  if (field.hasFilter) {
    setFilter(field, field.filter + letter);

    return;
  }

  activate(
    field,
    indexOfText(
      shownItems(field),
      field.activeIndex,
      dropdownService.type(letter),
    ),
  );
}

function onKeyDown(field: SelectElement, event: KeyboardEvent) {
  const { key } = event;
  const isInFilter = event.target instanceof HTMLInputElement;

  if (isOff(field) || event.isComposing || event.ctrlKey || event.metaKey) {
    return;
  }

  if (key === 'Tab') {
    if (field.isOpen) {
      closeMenu(field);
    }

    return;
  }

  // These move the caret in the filter.
  if (isInFilter && ['Home', 'End', ' '].includes(key)) {
    return;
  }

  // A space can also be a part of what people type.
  const isInText =
    field.isOpen && (field.hasFilter || dropdownService.isTyping);

  const isChoosing = key === 'Enter' || (key === ' ' && !isInText);

  if (key === 'Escape' && field.isOpen) {
    closeMenu(field);
  } else if ((isChoosing || isMovingKey(key)) && !field.isOpen) {
    openMenu(field);
  } else if (isChoosing) {
    choose(field, field.activeIndex);
  } else if (isMovingKey(key)) {
    activate(field, indexAfterKey(shownItems(field), field.activeIndex, key));
  } else if ([...key].length === 1 && !isInFilter && !event.altKey) {
    onLetter(field, key);
  } else {
    return;
  }

  // Otherwise the page scrolls, the dialog around it closes, or the letter is typed twice.
  event.preventDefault();
}

function renderClearButton(field: SelectElement) {
  return (
    <button
      part="clear"
      class="clear"
      type="button"
      // The Delete key does the same, so it doesn't need another stop.
      tabindex={-1}
      onMouseDown={event => event.preventDefault()}
      onClick={event => {
        event.stopPropagation();
        field.clear();
        controlOf(field)?.focus();
      }}
    >
      <zwe-icon name="x" label={field.clearLabel}></zwe-icon>
    </button>
  );
}

function renderFilter(field: SelectElement) {
  return (
    <div class="filter">
      <zwe-icon name="search"></zwe-icon>

      <input
        id="filter"
        part="filter"
        class="filter-input"
        role="combobox"
        type="text"
        autocomplete="off"
        aria-label={field.filterLabel}
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="list"
        aria-activedescendant={activeId(field.activeIndex)}
        placeholder={field.filterLabel}
        value={field.filter}
        onInput={event =>
          setFilter(field, (event.target as HTMLInputElement).value)
        }
        onKeyDown={event => onKeyDown(field, event)}
      />
    </div>
  );
}

type SelectFieldProps = { field: SelectElement; onLabelChange: () => void };

/**
 * Everything that a select and a multiselect show.
 * Not an element of its own, so that nobody can use it without one of them.
 */
export const SelectField: FunctionalComponent<SelectFieldProps> = ({
  field,
  onLabelChange,
}) => {
  const { isOpen, activeIndex, hasFilter } = field;
  const isFieldOff = isOff(field);
  const shown = isOpen ? shownItems(field) : [];
  const text = field.selectedText();

  return [
    <Field
      field={field}
      labelAttributes={{ id: 'label' }}
      labelSlot={LABEL_SLOT}
      hasProblem={hasErrors(field)}
      onLabelChange={onLabelChange}
      onBoxClick={() => (isOpen ? closeMenu(field) : openMenu(field))}
    >
      {/* biome-ignore lint/a11y/useFocusableInteractive: it is focusable, unless it is disabled */}
      {/* biome-ignore lint/a11y/useAriaActivedescendantWithTabindex: the same */}
      <div
        id="control"
        part="control"
        class={{ control: true, '--empty': !text }}
        role="combobox"
        tabindex={isFieldOff ? undefined : 0}
        aria-label={field.label || undefined}
        aria-labelledby={field.label ? undefined : 'label'}
        aria-haspopup="listbox"
        aria-expanded={isOpen ? 'true' : 'false'}
        aria-controls={isOpen ? 'list' : undefined}
        aria-activedescendant={
          isOpen && !hasFilter ? activeId(activeIndex) : undefined
        }
        aria-required={field.isRequired ? 'true' : undefined}
        aria-disabled={isFieldOff ? 'true' : undefined}
        aria-invalid={hasErrors(field) ? 'true' : undefined}
        aria-describedby="errors"
        onKeyDown={event => {
          if (['Delete', 'Backspace'].includes(event.key)) {
            if (field.hasClearButton && !isFieldOff && text) {
              field.clear();
            }
          } else {
            onKeyDown(field, event);
          }
        }}
      >
        {/* An empty line would have no height. */}
        {text || field.placeholder || '\u200b'}
      </div>

      {field.hasClearButton && text && !isFieldOff && renderClearButton(field)}

      <zwe-icon part="arrow" class="arrow" name="chevron-down"></zwe-icon>
    </Field>,

    <DropdownMenu
      isOpen={isOpen}
      items={shown}
      activeIndex={activeIndex}
      label={field.label}
      emptyLabel={field.emptyLabel}
      isMultiple={field.isMultiple}
      stateOf={index => stateOf(field, shown[index], shown)}
      onActivate={index => (field.activeIndex = index)}
      onChoose={index => choose(field, index)}
    >
      {hasFilter && renderFilter(field)}
    </DropdownMenu>,
  ];
};
