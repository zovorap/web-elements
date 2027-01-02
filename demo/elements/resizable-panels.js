import '@zovorap/web-elements/components/zwe-resizable-panel.js';
import '@zovorap/web-elements/components/zwe-resizable-panels.js';

const STORAGE_KEY = 'zwe-demo-panels';

export default {
  id: 'resizable-panels',
  title: 'Resizable panels',
  summary:
    'Two or more panels with dividers between them, which people move to give one panel more room. On narrow screens, the panels are below each other instead.',
  tags: ['zwe-resizable-panels', 'zwe-resizable-panel'],
  eventsHint: 'Move a divider to see the events.',

  playground: `
<zwe-resizable-panels style="height: 260px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Folders" size="25%">
    Inbox, drafts, sent and archive.
  </zwe-resizable-panel>
  <zwe-resizable-panel label="Messages">
    Three new messages since this morning.
  </zwe-resizable-panel>
  <zwe-resizable-panel label="Preview" size="40%">
    “Can you deliver it on Friday? We are at home from nine until noon.”
  </zwe-resizable-panel>
</zwe-resizable-panels>`,

  // Three panels below each other need more height, or there is nothing left to resize.
  fitPlayground(live) {
    const panels = live.querySelector('zwe-resizable-panels');
    const height = panels.orientation === 'column' ? '520px' : '260px';

    // Every change calls this again.
    if (panels.style.height !== height) {
      panels.style.height = height;
    }
  },

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-resizable-panels-divider-size': '16px',
    '--zwe-resizable-panels-padding': '24px',
  },

  examples: [
    {
      title: 'A panel that keeps its width',
      text: 'With a size such as `180px`, a panel stays the same when the window changes, and the others get the rest. `min-size` and `max-size` are the limits for people. With a percentage instead, a panel follows the room.',
      html: `
<zwe-resizable-panels stack-below="300" style="height: 200px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Menu" size="180px" min-size="120px" max-size="260px">
    From 120 to 260 pixels.
  </zwe-resizable-panel>
  <zwe-resizable-panel label="Page" min-size="120px">
    Everything that is left.
  </zwe-resizable-panel>
</zwe-resizable-panels>`,
    },
    {
      title: 'Below each other, and both',
      text: 'With `orientation="column"`, the panels are below each other. Give the element a height then, with room for more than the smallest sizes (`5rem` for each panel by default). Otherwise there is nothing to resize. For both directions, put one element inside a panel of another.',
      html: `
<zwe-resizable-panels stack-below="300" style="height: 320px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Files" size="35%">
    index.html, style.scss and main.js.
  </zwe-resizable-panel>
  <zwe-resizable-panel style="--zwe-resizable-panels-padding: 0">
    <zwe-resizable-panels orientation="column" style="--zwe-resizable-panels-padding: 12px">
      <zwe-resizable-panel label="Editor" size="65%">
        The file that is open.
      </zwe-resizable-panel>
      <zwe-resizable-panel label="Terminal">
        What the last command said.
      </zwe-resizable-panel>
    </zwe-resizable-panels>
  </zwe-resizable-panel>
</zwe-resizable-panels>`,
    },
    {
      title: 'With the keyboard',
      text: 'By default, people move the dividers with a mouse or touch, and the keyboard skips them. With `has-keyboard-resizing`, Tab also reaches the dividers, and the arrow keys move them. People who can’t use a mouse or touch need this to resize. Keep it off if the app uses the arrow keys for something else, such as the next slide.',
      html: `
<zwe-resizable-panels has-keyboard-resizing stack-below="300" style="height: 160px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Notes">Press Tab to get to the divider.</zwe-resizable-panel>
  <zwe-resizable-panel label="Tasks">Then press an arrow key.</zwe-resizable-panel>
</zwe-resizable-panels>`,
    },
    {
      title: 'Hide a panel',
      text: 'Set `hidden` on a panel, for example with a toggle. Its divider goes too, and the others take its room.',
      html: `
<zwe-toggle class="show-details" label="Show details" is-checked></zwe-toggle>
<zwe-resizable-panels stack-below="300" style="height: 160px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Orders">Twelve orders.</zwe-resizable-panel>
  <zwe-resizable-panel class="details" label="Details" size="40%">Order 2041.</zwe-resizable-panel>
</zwe-resizable-panels>`,
      code: `
<zwe-toggle label="Show details" is-checked></zwe-toggle>
<zwe-resizable-panels>
  <zwe-resizable-panel label="Orders">Twelve orders.</zwe-resizable-panel>
  <zwe-resizable-panel id="details" label="Details" size="40%">Order 2041.</zwe-resizable-panel>
</zwe-resizable-panels>

<script>
  document.querySelector('zwe-toggle').addEventListener('zweChange', event => {
    document.querySelector('#details').hidden = !event.detail.isChecked;
  });
</script>`,
      setUp(view) {
        view
          .querySelector('.show-details')
          .addEventListener('zweChange', event => {
            view.querySelector('.details').hidden = !event.detail.isChecked;
          });
      },
    },
    {
      title: 'Remember the sizes',
      text: 'Save what `zweResize` tells, and set it as the `size` of each panel the next time. Resize these and reload the page. It fires once people let go of the divider.',
      html: `
<zwe-resizable-panels class="remembered" stack-below="300" style="height: 160px; --zwe-resizable-panels-padding: 12px">
  <zwe-resizable-panel label="Questions">Questions</zwe-resizable-panel>
  <zwe-resizable-panel label="Answers">Answers</zwe-resizable-panel>
</zwe-resizable-panels>`,
      code: `
<zwe-resizable-panels>
  <zwe-resizable-panel label="Questions">Questions</zwe-resizable-panel>
  <zwe-resizable-panel label="Answers">Answers</zwe-resizable-panel>
</zwe-resizable-panels>

<script>
  const panels = document.querySelector('zwe-resizable-panels');
  const saved = JSON.parse(localStorage.getItem('sizes') ?? '[]');

  saved.forEach((size, index) => {
    panels.children[index].size = size;
  });

  panels.addEventListener('zweResize', event => {
    localStorage.setItem('sizes', JSON.stringify(event.detail.sizes));
  });
</script>`,
      setUp(view) {
        const panels = view.querySelector('.remembered');

        // Some previews block storage.
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');

          for (const [index, size] of saved.entries()) {
            panels.children[index].size = size;
          }
        } catch {}

        panels.addEventListener('zweResize', event => {
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(event.detail.sizes),
            );
          } catch {}
        });
      },
    },
    {
      title: 'Your own style',
      text: 'The colors and the room between the panels are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-resizable-panels-divider-size: 16px;
    --zwe-resizable-panels-divider-color: transparent;
    --zwe-resizable-panels-handle-color: #b57aa8;
    --zwe-resizable-panels-active-color: #7a2f6b;
    --zwe-resizable-panels-padding: 12px;
    height: 160px;
  }

  .plum > *::part(content) {
    border-radius: 8px;
    background: #fbeef8;
    color: #3b0a22;
  }
</style>
<zwe-resizable-panels class="plum" stack-below="300">
  <zwe-resizable-panel label="Lunch">Soup, salad and sandwiches.</zwe-resizable-panel>
  <zwe-resizable-panel label="Dinner">Pasta, fish and stew.</zwe-resizable-panel>
</zwe-resizable-panels>`,
    },
  ],

  keyboard: [
    [
      'Tab',
      'Moves to the content of a panel. With has-keyboard-resizing, also to the divider after it, for the keys below',
    ],
    ['Left arrow, Right arrow', 'Moves the divider between two columns'],
    ['Up arrow, Down arrow', 'Moves the divider between two rows'],
    ['Home, End', 'Moves the divider as far as it can go'],
  ],

  accessibility: [
    'People who can’t use a mouse or touch can only resize with `has-keyboard-resizing`. It is off by default, and a divider is only a line for screen readers then.',
    'With `has-keyboard-resizing`, set a `label` on each panel. Screen readers call the divider after it “Resize Folders”, for example, and say where it is in percent.',
    'The area to grab is wider than the divider looks, and wider still on touch screens.',
    'When the panels are stacked, the dividers are only lines, and the keyboard skips them.',
    'In right-to-left text, the first panel is on the right, and the arrow keys follow.',
    'A double-click on a divider brings back the first sizes. With `has-keyboard-resizing`, people move it back with the arrow keys.',
  ],
};
