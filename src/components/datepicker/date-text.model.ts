export type DateField = 'day' | 'month' | 'year';

/** How a language writes a date in digits. */
export type DateFormat = {
  /** The day, the month and the year in their order, and the texts around them. */
  parts: { field?: DateField; text: string }[];
  /** What people see before they type, such as `mm/dd/yyyy`. */
  hint: string;
};
