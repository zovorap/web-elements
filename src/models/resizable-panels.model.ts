/** What the zweResize event of resizable panels carries. */
export type ResizablePanelsResizeDetail = {
  /** The `size` of every panel, in order, such as `300px` or `41.5%`. Empty for a hidden panel that has none. */
  sizes: string[];
};
