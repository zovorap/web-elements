/** Where the messages of one element at one position are, for placing them. */
export type ToastListBox = {
  list: HTMLElement;
  isTop: boolean;
  left: number;
  right: number;
  /** Its height without a limit. */
  height: number;
  /** Where its element starts, from the edge of the screen. */
  origin: number;
  room: number;
  padding: number;
};
