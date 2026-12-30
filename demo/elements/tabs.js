import '@zovorap/web-elements/components/zwe-tab.js';
import '@zovorap/web-elements/components/zwe-tabs.js';

export default {
  id: 'tabs',
  title: 'Tabs',
  summary:
    'Switches between sections of a page, of which people see one at a time. Tabs that do not fit move to a menu, so the bar always stays on one line.',
  tags: ['zwe-tabs', 'zwe-tab'],
  eventsHint: 'Open another tab to see the events.',

  playground: `
<zwe-tabs value="orders" label="Customer">
  <zwe-tab value="profile" label="Profile" icon="user">
    Name, address and phone number.
  </zwe-tab>
  <zwe-tab value="orders" label="Orders" badge="12">
    Twelve orders since March, of which one is on its way.
  </zwe-tab>
  <zwe-tab value="invoices" label="Invoices">
    All invoices are paid.
  </zwe-tab>
  <zwe-tab value="returns" label="Returns" is-disabled>
    Nothing was sent back.
  </zwe-tab>
  <zwe-tab value="messages" label="Messages" badge="New">
    “Can you deliver it on Friday?”
  </zwe-tab>
  <zwe-tab value="notes" label="Notes">
    Prefers to be called in the morning.
  </zwe-tab>
  <button slot="end" class="zwe-button --secondary --small" type="button">Edit</button>
</zwe-tabs>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-tabs-padding-block': '12px',
    '--zwe-tabs-padding-inline': '16px',
    '--zwe-tab-padding-block': '16px',
    '--zwe-tab-padding-inline': '0',
  },

  examples: [
    {
      title: 'Tabs that do not fit',
      text: 'Drag the corner of the box. What counts is the width of the element, not the one of the screen. The open tab always stays in the bar: one that you choose in the menu gets the last place. The button says how many tabs are in the menu.',
      html: `
<style>
  .resizable {
    inline-size: 26rem;
    max-inline-size: 100%;
    padding: 16px;
    border: 1px solid var(--zwe-color-border);
    overflow: hidden;
    resize: horizontal;
  }
</style>
<div><div class="resizable">
  <zwe-tabs label="Months">
    <zwe-tab label="January">31 days.</zwe-tab>
    <zwe-tab label="February">28 or 29 days.</zwe-tab>
    <zwe-tab label="March">31 days.</zwe-tab>
    <zwe-tab label="April">30 days.</zwe-tab>
    <zwe-tab label="May">31 days.</zwe-tab>
    <zwe-tab label="June">30 days.</zwe-tab>
  </zwe-tabs>
</div></div>`,
      code: `
<style>
  .resizable {
    inline-size: 26rem;
    max-inline-size: 100%;
    padding: 16px;
    border: 1px solid var(--zwe-color-border);
    overflow: hidden;
    resize: horizontal;
  }
</style>
<div class="resizable">
  <zwe-tabs label="Months">
    <zwe-tab label="January">31 days.</zwe-tab>
    <zwe-tab label="February">28 or 29 days.</zwe-tab>
    <zwe-tab label="March">31 days.</zwe-tab>
    <zwe-tab label="April">30 days.</zwe-tab>
    <zwe-tab label="May">31 days.</zwe-tab>
    <zwe-tab label="June">30 days.</zwe-tab>
  </zwe-tabs>
</div>`,
    },
    {
      title: 'Something at the end of the bar',
      text: 'Put other content in the `end` slot. It gets its room before the tabs do. If it is too wide even then, its content continues on the next line.',
      html: `
<zwe-tabs label="Project">
  <zwe-tab label="Tasks" badge="4">Four tasks are open.</zwe-tab>
  <zwe-tab label="Files">There are no files yet.</zwe-tab>
  <zwe-tab label="Members">Three people work on this.</zwe-tab>
  <button slot="end" class="zwe-button --primary --small" type="button">
    <zwe-icon name="plus"></zwe-icon> Add
  </button>
</zwe-tabs>`,
    },
    {
      title: 'Small',
      text: 'With `variant="small"`, the tabs take less room. That suits a part of a page, such as a card.',
      html: `
<div class="card">
  <zwe-tabs variant="small" label="Period" style="justify-self: stretch">
    <zwe-tab label="Day">Three visitors.</zwe-tab>
    <zwe-tab label="Week">Twenty visitors.</zwe-tab>
    <zwe-tab label="Month">Ninety visitors.</zwe-tab>
  </zwe-tabs>
</div>`,
    },
    {
      title: 'Only the bar',
      text: 'Leave the tabs empty when something else shows the content, such as a router. Listen to `zweChange`, and set `value` when the page changes in another way.',
      html: `
<zwe-tabs label="Pages" value="/team">
  <zwe-tab value="/home" label="Home"></zwe-tab>
  <zwe-tab value="/team" label="Team"></zwe-tab>
  <zwe-tab value="/contact" label="Contact"></zwe-tab>
</zwe-tabs>`,
      code: `
<zwe-tabs label="Pages">
  <zwe-tab value="/home" label="Home"></zwe-tab>
  <zwe-tab value="/team" label="Team"></zwe-tab>
  <zwe-tab value="/contact" label="Contact"></zwe-tab>
</zwe-tabs>

<script>
  const tabs = document.querySelector('zwe-tabs');

  tabs.value = router.path;
  tabs.addEventListener('zweChange', event => {
    router.go(event.detail.value);
  });
</script>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and spacing are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-tabs-active-color: #7a2f6b;
    --zwe-tabs-border-color: transparent;
    --zwe-tabs-padding-block: 8px;
    padding: 16px;
    background: #fbeef8;
    color: #3b0a22;
  }

  .plum::part(active-tab) {
    font-style: italic;
  }
</style>
<zwe-tabs class="plum" label="Menu">
  <zwe-tab label="Lunch">Soup, salad and sandwiches.</zwe-tab>
  <zwe-tab label="Dinner">Pasta, fish and stew.</zwe-tab>
  <zwe-tab label="Drinks">Juice, tea and coffee.</zwe-tab>
</zwe-tabs>`,
    },
  ],

  keyboard: [
    [
      'Tab',
      'Moves to the open tab, then to the button for the menu and to the content',
    ],
    [
      'Left arrow, Right arrow',
      'Opens the previous or next tab, or moves to the button for the menu, and wraps around at the ends',
    ],
    ['Home, End', 'Opens the first or last tab in the bar'],
    ['Enter, Space, Down arrow, Up arrow', 'On that button, opens the menu'],
    ['Down arrow, Up arrow', 'In the menu, moves to the next or previous tab'],
    ['A letter', 'In the menu, moves to a tab that starts with it'],
    ['Enter, Space', 'In the menu, opens the tab and moves to it in the bar'],
    ['Escape', 'Closes the menu'],
  ],

  accessibility: [
    'Set `label` to say what the tabs are about, such as “Customer”. Screen readers announce it, but it is not visible.',
    'Screen readers also count the tabs in the menu, such as “tab 2 of 6”.',
    'The content of the closed tabs stays in the page, but is hidden from everyone.',
    'In right-to-left text, the bar starts at the right, and the arrow keys follow.',
    'If only the bar is used, give the content its own heading, because the tabs can not point to it.',
  ],
};
