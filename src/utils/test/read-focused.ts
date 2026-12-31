import { cdp } from 'vitest/browser';

/** What the browser tells screen readers about the element with the focus. */
export async function readFocused() {
  const session = cdp() as unknown as {
    send(method: string, options?: object): Promise<any>;
  };
  let focused = document.activeElement!;

  while (focused.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }

  // The tests run in a frame, whose elements the protocol only finds by looking through everything.
  focused.setAttribute('data-found', '');

  const { root: page } = await session.send('DOM.getDocument', {
    depth: -1,
    pierce: true,
  });

  focused.removeAttribute('data-found');

  const find = (node: any): any =>
    node.attributes?.includes('data-found')
      ? node
      : [
          ...(node.children ?? []),
          ...(node.shadowRoots ?? []),
          ...(node.contentDocument ? [node.contentDocument] : []),
        ]
          .map(find)
          .find(Boolean);

  const { backendNodeId } = find(page);
  const { nodes } = await session.send('Accessibility.getPartialAXTree', {
    backendNodeId,
    fetchRelatives: false,
  });

  return {
    name: nodes[0].name?.value,
    description: nodes[0].description?.value,
  };
}
