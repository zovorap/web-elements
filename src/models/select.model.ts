import type { DropdownItem } from '@models/dropdown.model';
import type { FieldElement } from '@models/form.model';

/** One option of a `zwe-select` or a `zwe-multiselect`. */
export type SelectOption = {
  /** What the form sends. */
  value: string;
  /** What people see. By default the value. */
  label?: string;
  isDisabled?: boolean;
};

/** Options under a heading. */
export type SelectOptionGroup = {
  label: string;
  options: SelectOption[];
  /** Turns off all of its options. */
  isDisabled?: boolean;
};

/** What the zweChange event of a select carries. */
export type SelectChangeDetail = { value: string };

/** What the zweChange event of a multiselect carries. */
export type MultiselectChangeDetail = { value: string[] };

/** An option in the menu, or the line that selects all of them. */
export type SelectItem = DropdownItem & { value: string };

/** A select or a multiselect, as far as the code that both share needs to know it. */
export type SelectElement = FieldElement & {
  placeholder: string;
  options?: (SelectOption | SelectOptionGroup)[];
  hasFilter: boolean;
  filterLabel: string;
  emptyLabel: string;
  hasClearButton: boolean;
  clearLabel: string;
  /** Only a multiselect has one. */
  selectAllLabel?: string;
  /** All options, also the ones that the filter hides. */
  items: SelectItem[];
  isOpen: boolean;
  /** The line that the keyboard or the mouse is at, or -1. */
  activeIndex: number;
  filter: string;
  isMultiple: boolean;
  isSelected(item: SelectItem): boolean;
  /** What the closed field shows. Empty if nothing is selected. */
  selectedText(): string;
  /** Takes over the choice of a person. Gets the lines that the menu shows. */
  choose(item: SelectItem, shown: SelectItem[]): void;
  clear(): void;
};
