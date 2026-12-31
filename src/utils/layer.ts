/** The elements that show their content on top of the page. One can be inside another. */
const LAYERS = 'zwe-dialog, zwe-popover';

const isOwn = (element: Element, layer: HTMLElement) =>
  element.closest(LAYERS) === layer;

/** What should have the focus when a dialog or a popover opens, if its content says so. */
export const findAutofocus = (layer: HTMLElement) =>
  [...layer.querySelectorAll<HTMLElement>('[autofocus]')].find(each =>
    isOwn(each, layer),
  );

/**
 * Calls `close` when people send a form with `method="dialog"` in a dialog or a popover. The browser only does this
 * for its own `dialog` tag.
 */
export function onDialogSubmit(
  event: SubmitEvent,
  layer: HTMLElement,
  close: () => void,
) {
  const form = event.target as HTMLFormElement;
  const method =
    event.submitter?.getAttribute('formmethod') ?? form.getAttribute('method');

  if (!isOwn(form, layer) || method?.toLowerCase() !== 'dialog') {
    return;
  }

  // A framework can still stop the event after this listener.
  setTimeout(() => {
    if (!event.defaultPrevented) {
      close();
    }
  });
}
