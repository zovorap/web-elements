import { toastService } from '@zovorap/web-elements';

/** What `toastService.show` returned for each click on Start in the example "Close it from code". */
const uploads = [];

function startUpload() {
  uploads.push(
    toastService.show({ title: 'Uploading your photos', duration: 0 }),
  );
}

/** Closes only the messages of Start, and does nothing if there are none. */
async function finishUploads() {
  for (const id of await Promise.all(uploads.splice(0))) {
    toastService.close(id);
  }
}

// The buttons on this page use these in their onclick attribute, which only sees global names.
Object.assign(window, { toastService, startUpload, finishUploads });

const OWN_STYLE = `
<style>
  .plum {
    --zwe-toast-success-background: #7a2f6b;
    --zwe-toast-success-color: #fff;
    --zwe-toast-width: 18rem;
  }

  .plum::part(progress) {
    display: none;
  }
</style>`;

const option = (name, docs) =>
  `<tr><td data-label="Option"><code style="white-space: nowrap">${name}</code></td><td>${docs}</td></tr>`;

/** The settings of the playground that a call to `show` can't have, as code for a whole app. */
function settingsCode(toast) {
  const quote = text => `'${text.replace(/['\\]/g, '\\$&')}'`;
  const settings = [
    ['label', toast.getAttribute('label')],
    ['closeLabel', toast.getAttribute('close-label')],
  ]
    .filter(([, value]) => value !== null)
    .map(([name, value]) => `${name}: ${quote(value)}`);

  const configure = settings.length
    ? `// Once, when your app starts\ntoastService.configure({ ${settings.join(', ')} });\n\n`
    : '';

  const styles = [...toast.style].map(
    name => `  ${name}: ${toast.style.getPropertyValue(name).trim()};\n`,
  );

  const css = styles.length
    ? `\n\n/* In your CSS */\nzwe-toast {\n${styles.join('')}}`
    : '';

  return { configure, css };
}

export default {
  id: 'toast',
  title: 'Toast',
  summary:
    'Short messages in a corner of the screen. They can have buttons, and a bar shows how much time is left. Call `toastService.show` from anywhere in your code, no tag needed. For a message that is part of the page, use a [message](#message).',
  tags: ['zwe-toast'],
  eventsHint: 'Close a message to see the events.',

  playground: `
<zwe-toast></zwe-toast>
<button class="zwe-button --primary" onclick="this.previousElementSibling.show({
  type: this.previousElementSibling.dataset.type ?? 'warning',
  title: 'The disk is almost full',
  text: '2 GB left.',
  duration: 10000,
  actions: [{
    label: 'Snooze for 1 hour',
    action() {},
  }],
})">Show a message</button>`,

  options: [
    {
      label: 'type',
      choices: ['info', 'success', 'warning', 'error'],
      read: toast => toast.dataset.type ?? 'warning',
      write: (toast, type) => {
        toast.dataset.type = type;
      },
    },
  ],

  // The tag above is only there for the options of the playground. Apps use the service.
  playgroundCode(live) {
    const toast = live.querySelector('zwe-toast');
    const position = toast.getAttribute('position') ?? 'top-right';
    const positionLine =
      position === 'top-right' ? '' : `\n  position: '${position}',`;
    const { configure, css } = settingsCode(toast);

    return `import { toastService } from '@zovorap/web-elements';

${configure}toastService.show({
  type: '${toast.dataset.type ?? 'warning'}',
  title: 'The disk is almost full',
  text: '2 GB left.',
  duration: 10000,${positionLine}
  actions: [{ label: 'Snooze for 1 hour', action: () => snooze(60) }],
});${css}`;
  },

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-toast-width': '22rem',
  },

  gallery: {
    title: 'Options of a message',
    html: `
<table>
  <thead><tr><th scope="col">Option</th><th scope="col">What it does</th></tr></thead>
  <tbody>
    ${option('title', 'The main message, as plain text. The only one you have to set.')}
    ${option('text', 'More details below the title, as plain text.')}
    ${option('html', 'The same as <code>text</code>, but with links, lists, headings and other simple HTML. Shown instead of <code>text</code>. Not for text that a user typed.')}
    ${option('type', '<code>info</code> (default), <code>success</code>, <code>warning</code> or <code>error</code>. Sets the icon and the color.')}
    ${option('actions', 'A button for each entry: its <code>label</code> and the function to run (<code>action</code>). A click also closes the message, unless the entry has <code>shouldKeepOpen: true</code>.')}
    ${option('duration', 'Milliseconds until it closes, or <code>0</code> to keep it until someone closes it. By default 5000. Errors and messages with actions stay.')}
    ${option('position', 'Any of <code>top-</code> or <code>bottom-</code> with <code>left</code>, <code>center</code> or <code>right</code>. By default <code>top-right</code>, or the one from <code>toastService.configure</code>.')}
  </tbody>
</table>`,
  },

  examples: [
    {
      title: 'Types',
      text: 'An error stays until someone closes it. The others close after 5 seconds, unless they have actions.',
      html: `
<div class="row toast-types">
  <button class="zwe-button --secondary --info" onclick="toastService.show({ title: 'A new version is available' })">Info</button>
  <button class="zwe-button --secondary --success" onclick="toastService.show({ type: 'success', title: 'Your changes are saved' })">Success</button>
  <button class="zwe-button --secondary --warning" onclick="toastService.show({ type: 'warning', title: 'You are offline' })">Warning</button>
  <button class="zwe-button --secondary --error" onclick="toastService.show({ type: 'error', title: 'The file could not be saved', text: 'Check your connection and try again.' })">Error</button>
</div>`,
      code: `
import { toastService } from '@zovorap/web-elements';

toastService.show({ title: 'A new version is available' });
toastService.show({ type: 'success', title: 'Your changes are saved' });
toastService.show({ type: 'warning', title: 'You are offline' });
toastService.show({
  type: 'error',
  title: 'The file could not be saved',
  text: 'Check your connection and try again.',
});`,
    },
    {
      title: 'Actions',
      text: 'Each entry of `actions` adds a button that runs your function. A click also closes the message, unless the entry has `shouldKeepOpen: true`. A message with actions stays until someone closes it, unless you set `duration`.',
      html: `
<div>
  <button class="zwe-button --secondary" onclick="toastService.show({
    type: 'warning',
    title: 'The disk is almost full',
    text: '2 GB left.',
    actions: [
      { label: 'Snooze for 1 hour', action: () => {} },
      { label: 'Snooze for 1 day', action: () => {} },
      { label: 'Copy details', action: () => navigator.clipboard.writeText('2 GB left'), shouldKeepOpen: true },
    ],
  })">Show a warning</button>
</div>`,
      code: `
toastService.show({
  type: 'warning',
  title: 'The disk is almost full',
  text: '2 GB left.',
  actions: [
    { label: 'Snooze for 1 hour', action: () => snooze(60) },
    { label: 'Snooze for 1 day', action: () => snooze(24 * 60) },
    { label: 'Copy details', action: copyDetails, shouldKeepOpen: true },
  ],
});`,
    },
    {
      title: 'Links, lists and other HTML',
      text: '`html` takes a string with simple HTML and shows it instead of `text`. It keeps `h1` to `h6`, `div`, `section`, `p`, `br`, `hr`, `ul`, `ol`, `li`, `dl`, `dt`, `dd`, `a`, `b`, `strong`, `i`, `em`, `u`, `code` and `span`, with `class` and `style`, and the `href`, `target` and `title` of links. Classes of your page work in it. Everything else is left out, such as scripts, images, and styles that could cover the page or load something. Use `text` for anything that a user typed: in `html`, it could still use your classes and link to a bad site.',
      html: `
<div>
  <button class="zwe-button --secondary" onclick="toastService.show({
    type: 'warning',
    title: 'The upload is not complete',
    html: '<p>Two files are missing:</p><ul><li><code>report.pdf</code> is too large</li><li><code>photo.png</code> is <b>damaged</b></li></ul><hr><p style=&quot;text-align: end&quot;><a class=&quot;zwe-button --secondary --small&quot; href=&quot;#toast&quot;>How to fix them</a></p>',
    duration: 0,
  })">Show a message</button>
</div>`,
      code: `
toastService.show({
  type: 'warning',
  title: 'The upload is not complete',
  html: \`
    <p>Two files are missing:</p>
    <ul>
      <li><code>report.pdf</code> is too large</li>
      <li><code>photo.png</code> is <b>damaged</b></li>
    </ul>
    <hr>
    <p style="text-align: end">
      <a class="zwe-button --secondary --small" href="/help/uploads">How to fix them</a>
    </p>\`,
  duration: 0,
});`,
    },
    {
      title: 'Close it from code',
      text: '`toastService.show` returns a promise of the id of the message. Call `toastService.close` with that id, or without one to close all messages.',
      html: `
<div class="row">
  <button class="zwe-button --secondary" onclick="startUpload()">Start</button>
  <button class="zwe-button --secondary" onclick="finishUploads()">Finish</button>
  <button class="zwe-button --text" onclick="toastService.close()">Close all</button>
</div>`,
      code: `
const id = await toastService.show({ title: 'Uploading your photos', duration: 0 });
await upload();
toastService.close(id);

// Or everything that toastService shows
toastService.close();`,
    },
    {
      title: 'Position',
      text: 'Set `position` for one message. For another default, call `toastService.configure` once. It takes `position`, `label`, `closeLabel` and `class`, and a later call changes only what you pass.',
      html: `
<div class="row">
  <button class="zwe-button --secondary" onclick="toastService.show({ title: 'Down here', position: 'bottom-left' })">Bottom left</button>
  <button class="zwe-button --secondary" onclick="toastService.show({ title: 'In the middle', position: 'bottom-center' })">Bottom center</button>
</div>`,
      code: `
toastService.show({ title: 'Down here', position: 'bottom-left' });

// Or once, for all messages
toastService.configure({ position: 'bottom-left', closeLabel: 'Sluiten' });`,
    },
    {
      title: 'Your own style',
      text: 'Give all messages a class with `toastService.configure`, and style that class. Each type has a background and a color, such as `--zwe-toast-success-background`. With only a color, the background is a light tint of it. They win over the [theme](#theming). For anything else, style the parts with `::part()`, for example to hide the time bar.',
      // With its own tag, because the other examples on this page have the normal look.
      html: `
${OWN_STYLE}
<div>
  <zwe-toast class="plum" position="bottom-center"></zwe-toast>
  <button class="zwe-button --secondary" onclick="this.previousElementSibling.show({ type: 'success', title: 'Your gift is on its way' })">Show a message</button>
</div>`,
      code: `
${OWN_STYLE}

toastService.configure({ class: 'plum', position: 'bottom-center' });
toastService.show({ type: 'success', title: 'Your gift is on its way' });`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves through the buttons of the messages'],
    ['Enter or Space', 'Presses the button'],
    ['Escape', 'Closes the message that has the focus'],
  ],

  accessibility: [
    'Screen readers announce a new message without moving the focus. Errors interrupt what they are saying, the other types wait.',
    'The countdown of all messages waits while the pointer or the keyboard focus is on one of them, so people have time to read and choose.',
    'When a message with the focus closes, the focus goes to the next message, or back to where it was before.',
    'Someone can still miss a message. For something that people must not miss, set `duration: 0`, and offer the action elsewhere on the page too.',
    'The buttons come last in the tab order, because the service adds its element at the end of the page.',
    'To translate the hidden texts, call `toastService.configure` with `label` and `closeLabel`.',
  ],
};
