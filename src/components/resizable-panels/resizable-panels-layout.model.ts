/** The sizes of panels in pixels, and how small and large each can get. */
export type PanelsRoom = {
  sizes: number[];
  mins: number[];
  maxs: number[];
};

/** Where a divider is, from 0 to 100, and between which positions it can move. */
export type DividerRange = { now: number; min: number; max: number };
