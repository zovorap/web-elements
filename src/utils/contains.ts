/** Whether an element is inside another one or the same, also through shadow DOMs, which `contains` stops at. */
export function containsDeep(outer: Node, inner: Node): boolean {
  let node: Node | null = inner;

  while (node && node !== outer) {
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }

  return node === outer;
}
