/** One line in a dropdown menu. */
export type DropdownItem = {
  label: string;
  /** The heading that it is under. Items of a group have to follow each other. */
  group?: string;
  isDisabled: boolean;
  /** Whether it selects all the others, which are indented below it. */
  isSelectAll?: boolean;
};
