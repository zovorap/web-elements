import { dialogService, toastService } from '@zovorap/web-elements';
import '@zovorap/web-elements/components/zwe-dialog.js';
import '@zovorap/web-elements/components/zwe-input.js';
import '@zovorap/web-elements/components/zwe-select.js';

async function deleteFile() {
  const isSure = await dialogService.confirm({
    title: 'Delete this file?',
    text: 'You can not undo this.',
    confirmLabel: 'Delete',
    variant: 'danger',
  });

  toastService.show({
    title: isSure ? 'You chose Delete' : 'Nothing was deleted',
  });
}

async function leavePage() {
  const answer = await dialogService.show({
    title: 'Save your changes?',
    html: '<p>You changed <b>two</b> fields.</p>',
    actions: [
      { label: 'Discard', value: 'discard', variant: 'text' },
      { label: 'Save', value: 'save', variant: 'primary' },
    ],
  });

  toastService.show({ title: `The answer is ${answer}` });
}

/** For the example "Unsaved changes". */
async function keepChanges(event) {
  const dialog = event.target;

  if (!dialog.querySelector('zwe-input').value) {
    return;
  }

  event.preventDefault();

  const isSure = await dialogService.confirm({
    title: 'Discard your note?',
    confirmLabel: 'Discard',
    variant: 'danger',
  });

  if (isSure) {
    dialog.querySelector('zwe-input').value = '';
    dialog.isOpen = false;
  }
}

// The event doesn't bubble, so this listens on the way down.
document.addEventListener(
  'zweBeforeClose',
  event => {
    if (event.target.id === 'note') {
      keepChanges(event);
    }
  },
  { capture: true },
);

// The buttons on this page use these in their onclick attribute, which only sees global names.
Object.assign(window, { deleteFile, leavePage, toastService });

const option = (name, docs) =>
  `<tr><td data-label="Option"><code style="white-space: nowrap">${name}</code></td><td>${docs}</td></tr>`;

const PARAGRAPH =
  '<p>You can send back everything within 30 days. Put it in its own box, and keep the receipt of the post office.</p>';

export default {
  id: 'dialog',
  title: 'Dialog',
  summary:
    'A window on top of the page, for a question or a short task. The page behind it can not be used while it is open. To ask a question, call `dialogService` from anywhere in your code, no tag needed. For a message that nobody has to answer, use a [toast](#toast).',
  tags: ['zwe-dialog'],
  eventsHint: 'Open and close the dialog to see the events.',

  playground: `
<zwe-dialog heading="Invite someone">
  <form id="invite" method="dialog" style="display: grid; gap: 16px">
    <zwe-input type="email" name="email" label="Email" is-required autofocus></zwe-input>
    <zwe-select name="role" label="Role" value="reader">
      <option value="reader">Can read</option>
      <option value="editor">Can edit</option>
    </zwe-select>
  </form>
  <button slot="actions" class="zwe-button --text" type="button" onclick="this.closest('zwe-dialog').isOpen = false">Cancel</button>
  <button slot="actions" class="zwe-button --primary" form="invite">Invite</button>
</zwe-dialog>
<button class="zwe-button --primary" type="button" onclick="this.previousElementSibling.isOpen = true">Open the dialog</button>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-dialog-width': '32rem',
    '--zwe-dialog-padding': '24px',
  },

  gallery: {
    title: 'Options of dialogService',
    html: `
<table>
  <thead><tr><th scope="col">Option</th><th scope="col">What it does</th></tr></thead>
  <tbody>
    ${option('title', 'The heading, as plain text. The only one you have to set.')}
    ${option('text', 'More details, as plain text.')}
    ${option('html', 'The same as <code>text</code>, but with links, lists, headings and other simple HTML. Shown instead of <code>text</code>. Not for text that a user typed.')}
    ${option('actions', 'Only for <code>show</code>. A button for each entry: its <code>label</code>, the <code>value</code> that <code>show</code> returns, and its <code>variant</code>, which is one of the looks of a <a href="#button">button</a>. By default one button that closes the dialog.')}
    ${option('confirmLabel', 'Only for <code>confirm</code>. Text of the button that says yes, <code>OK</code> by default.')}
    ${option('cancelLabel', 'Only for <code>confirm</code>. Text of the button that says no, <code>Cancel</code> by default.')}
    ${option('variant', 'Only for <code>confirm</code>. <code>primary</code> (default), or <code>danger</code> for what can not be undone.')}
  </tbody>
</table>`,
  },

  examples: [
    {
      title: 'A question from code',
      text: '`dialogService.confirm` returns a promise. It is `true` only if people choose the button that says yes, and `false` if they close the dialog in any other way.',
      html: `
<div>
  <button class="zwe-button --secondary" onclick="deleteFile()">Delete a file</button>
</div>`,
      code: `
import { dialogService } from '@zovorap/web-elements';

const isSure = await dialogService.confirm({
  title: 'Delete this file?',
  text: 'You can not undo this.',
  confirmLabel: 'Delete',
  variant: 'danger',
});

if (isSure) {
  deleteFile();
}`,
    },
    {
      title: 'Your own buttons',
      text: '`dialogService.show` returns the `value` of the button that people choose, or `undefined` if they close the dialog in another way. A `primary` button has the focus at the start, so Enter chooses it.',
      html: `
<div>
  <button class="zwe-button --secondary" onclick="leavePage()">Leave the page</button>
</div>`,
      code: `
const answer = await dialogService.show({
  title: 'Save your changes?',
  html: '<p>You changed <b>two</b> fields.</p>',
  actions: [
    { label: 'Discard', value: 'discard', variant: 'text' },
    { label: 'Save', value: 'save', variant: 'primary' },
  ],
});`,
    },
    {
      title: 'Other texts and your own style for all questions',
      text: 'Call `dialogService.configure` once, when your app starts. It takes `confirmLabel`, `cancelLabel`, `closeLabel` and `class`, and a later call changes only what you pass.',
      code: `
dialogService.configure({
  cancelLabel: 'Annuleren',
  closeLabel: 'Sluiten',
  class: 'my-dialogs',
});`,
    },
    {
      title: 'Long content',
      text: 'The content scrolls, while the heading and the buttons stay visible. With `closed-by="any"`, a click outside closes the dialog too. Leave that out for a form, so that nobody loses what they typed.',
      html: `
<div>
  <zwe-dialog heading="Sending something back" closed-by="any">
    ${PARAGRAPH.repeat(12)}
    <button slot="actions" class="zwe-button --primary" type="button" onclick="this.closest('zwe-dialog').isOpen = false">Got it</button>
  </zwe-dialog>
  <button class="zwe-button --secondary" onclick="this.previousElementSibling.isOpen = true">Read the rules</button>
</div>`,
      code: `
<zwe-dialog heading="Sending something back" closed-by="any">
  <p>You can send back everything within 30 days. …</p>
  <button slot="actions" class="zwe-button --primary" type="button">Got it</button>
</zwe-dialog>`,
    },
    {
      title: 'Unsaved changes',
      text: 'Stop `zweBeforeClose` to keep the dialog open. Then ask what to do, and close it from code. Type something here and press Escape.',
      html: `
<div>
  <zwe-dialog id="note" heading="Add a note">
    <zwe-input label="Note" autofocus></zwe-input>
  </zwe-dialog>
  <button class="zwe-button --secondary" onclick="this.previousElementSibling.isOpen = true">Add a note</button>
</div>`,
      code: `
<zwe-dialog id="note" heading="Add a note">
  <zwe-input label="Note" autofocus></zwe-input>
</zwe-dialog>

<script type="module">
  const dialog = document.querySelector('#note');
  const input = dialog.querySelector('zwe-input');

  dialog.addEventListener('zweBeforeClose', async event => {
    if (!input.value) {
      return;
    }

    event.preventDefault();

    const isSure = await dialogService.confirm({
      title: 'Discard your note?',
      confirmLabel: 'Discard',
      variant: 'danger',
    });

    if (isSure) {
      input.value = '';
      dialog.isOpen = false;
    }
  });
</script>`,
    },
    {
      title: 'Your own style',
      text: 'Colors, width and spacing are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-dialog-background: #fbeef8;
    --zwe-dialog-color: #3b0a22;
    --zwe-dialog-backdrop-background: rgb(59 10 34 / 70%);
    --zwe-dialog-width: 22rem;
    --zwe-color-accent: #7a2f6b;
  }

  .plum::part(heading) {
    font-style: italic;
  }
</style>
<div>
  <zwe-dialog class="plum" heading="Gift wrap is free this week">Choose it when you pay.</zwe-dialog>
  <button class="zwe-button --secondary" onclick="this.previousElementSibling.isOpen = true">Open</button>
</div>`,
      code: `
<style>
  .plum {
    --zwe-dialog-background: #fbeef8;
    --zwe-dialog-color: #3b0a22;
    --zwe-dialog-backdrop-background: rgb(59 10 34 / 70%);
    --zwe-dialog-width: 22rem;
    --zwe-color-accent: #7a2f6b;
  }

  .plum::part(heading) {
    font-style: italic;
  }
</style>

<zwe-dialog class="plum" heading="Gift wrap is free this week">
  Choose it when you pay.
</zwe-dialog>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves through the dialog, and does not leave it for the page'],
    [
      'Escape',
      'Closes an open menu or a message with the focus, and else the dialog, unless closed-by is none',
    ],
    ['Arrow keys', 'Scroll content that is too long'],
  ],

  accessibility: [
    'Always set `heading`, because screen readers announce it when the dialog opens.',
    'The focus starts at the element with `autofocus`, or else at the content. After closing, it goes back to where it was.',
    'The page behind the dialog is blocked for the mouse, the keyboard and screen readers, and does not scroll.',
    'With `closed-by="none"`, give people a button that closes the dialog.',
    'Messages of `toastService` move into the open dialog, so people can read and use them there.',
    'People can drag the dialog by its header with a mouse. Nothing depends on that, so the keyboard needs no way to do it.',
    'For people who turned off motion, the dialog only fades in.',
  ],
};
