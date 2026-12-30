/** Sizes in pixels, and tabs by their index. */
export type TabsSpace = {
  /** The width of each tab when nothing cuts it off. */
  widths: number[];
  /** The room for the tabs and the button for the others together. */
  available: number;
  /** The width of the button that opens the menu with the others. */
  moreWidth: number;
  /** The open tab, which always gets a place. */
  active: number;
  /** The tab that got a place at the end earlier, or -1. It keeps it as long as the open tab fits too. */
  pinned: number;
};

export type TabsFit = {
  shown: Set<number>;
  /** The tab at the end that got its place although earlier ones don't fit, or -1. */
  pinned: number;
  /** Whether there is only one tab left, and even that one has to be cut off. */
  isCutOff: boolean;
};
