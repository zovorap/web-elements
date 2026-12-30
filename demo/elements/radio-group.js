import '@zovorap/web-elements/components/zwe-radio-button.js';
import '@zovorap/web-elements/components/zwe-radio-group.js';

export default {
  id: 'radio-group',
  title: 'Radio button group',
  summary: 'Lets people choose exactly one option from a group.',
  tags: ['zwe-radio-group', 'zwe-radio-button'],
  eventsHint: 'Choose an option to see the events.',

  playground: `
<zwe-radio-group label="Delivery" name="delivery">
  <zwe-radio-button value="standard" label="Standard, two to four days" is-checked></zwe-radio-button>
  <zwe-radio-button value="express" label="Express, next day"></zwe-radio-button>
  <zwe-radio-button value="pickup" label="Pick up in the shop"></zwe-radio-button>
</zwe-radio-group>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-radio-button-size': '1.25rem',
  },

  examples: [
    {
      title: 'In a row',
      text: 'Use `orientation="row"` for a few short options. They continue on the next line when there is no room.',
      html: `
<zwe-radio-group label="Size" orientation="row" value="m">
  <zwe-radio-button value="s" label="Small"></zwe-radio-button>
  <zwe-radio-button value="m" label="Medium"></zwe-radio-button>
  <zwe-radio-button value="l" label="Large"></zwe-radio-button>
</zwe-radio-group>`,
    },
    {
      title: 'As buttons',
      text: 'With `variant="buttons"`, the options look like buttons, and people still choose one of them. They are in a row and continue on the next line when there is no room.',
      html: `
<zwe-radio-group label="Status" variant="buttons" value="open">
  <zwe-radio-button value="all">All <small>42</small></zwe-radio-button>
  <zwe-radio-button value="open">Open <small>7</small></zwe-radio-button>
  <zwe-radio-button value="closed">Closed <small>35</small></zwe-radio-button>
</zwe-radio-group>`,
    },
    {
      title: 'As merged buttons',
      text: 'With `variant="merged-buttons"`, there is no gap between the buttons. They go below each other when the group is too narrow for a row. Put the radio buttons directly in the group, without other tags around them.',
      html: `
<zwe-radio-group label="View" variant="merged-buttons" value="week">
  <zwe-radio-button value="day" label="Day"></zwe-radio-button>
  <zwe-radio-button value="week" label="Week"></zwe-radio-button>
  <zwe-radio-button value="month" label="Month"></zwe-radio-button>
</zwe-radio-group>`,
    },
    {
      title: 'Small buttons',
      text: 'Use `variant="small-merged-buttons"` where space is tight, such as in a table or a toolbar. The separate ones are `variant="small-buttons"`.',
      html: `
<zwe-radio-group label="View" variant="small-merged-buttons" value="week">
  <zwe-radio-button value="day" label="Day"></zwe-radio-button>
  <zwe-radio-button value="week" label="Week"></zwe-radio-button>
  <zwe-radio-button value="month" label="Month"></zwe-radio-button>
</zwe-radio-group>`,
    },
    {
      title: 'Rich labels and disabled options',
      text: "Put other tags inside a radio button when `label` is not enough. Keep links and buttons out of it. People can't choose a disabled option, and arrow keys skip it.",
      html: `
<zwe-radio-group label="Plan" value="free">
  <zwe-radio-button value="free">Free <small>Three projects</small></zwe-radio-button>
  <zwe-radio-button value="team">Team <small>Unlimited projects</small></zwe-radio-button>
  <zwe-radio-button value="company" is-disabled>Company <small>Not available yet</small></zwe-radio-button>
</zwe-radio-group>`,
    },
    {
      title: 'In a form',
      text: 'The form sends the value of the chosen option under the `name` of the group. It also resets the group, and with `is-required` it asks for a choice.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-radio-group label="Contact me by" name="contact" is-required>
    <zwe-radio-button value="email" label="Email"></zwe-radio-button>
    <zwe-radio-button value="phone" label="Phone"></zwe-radio-button>
  </zwe-radio-group>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-radio-group label="Contact me by" name="contact" is-required>
    <zwe-radio-button value="email" label="Email"></zwe-radio-button>
    <zwe-radio-button value="phone" label="Phone"></zwe-radio-button>
  </zwe-radio-group>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'From code',
      text: 'Read or set the `value` of the group. `zweChange` only fires for what people do.',
      code: `
const group = document.querySelector('zwe-radio-group');

group.value = 'express';
group.addEventListener('zweChange', event => {
  console.log(event.detail.value);
});`,
      html: '',
    },
    {
      title: 'Your own style',
      text: 'Colors and size are CSS custom properties, and they win over the [theme](#theming). Set them on the group or on one option. For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-radio-button-active-color: #7a2f6b;
    --zwe-radio-button-mark-color: #ffd84d;
    --zwe-radio-button-size: 1.75rem;
  }
</style>
<zwe-radio-group class="plum" label="Gift wrap" value="paper">
  <zwe-radio-button value="paper" label="Paper"></zwe-radio-button>
  <zwe-radio-button value="cloth" label="Cloth"></zwe-radio-button>
</zwe-radio-group>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the chosen option, or to the first one, and then out'],
    [
      'Arrow keys',
      'Choose the next or previous option, and wrap around at the ends',
    ],
    ['Space', 'Chooses the focused option'],
  ],

  accessibility: [
    'To change the place in the tab order, use the standard `tabindex` attribute on the group, not on its options. With `-1`, the Tab key skips it.',
    'Screen readers announce the `label` of the group, and the place of each option in it, such as "2 of 3".',
    'The whole label can be clicked, not only the circle.',
    'To leave out a visible label, set `label` anyway and hide it with `::part(label) { display: none; }`. Screen readers still announce it.',
    'Choose an option in advance when one fits most people. It can be changed, but not cleared, like the radio buttons of the browser.',
    'A missing required choice shows an error below it, when people leave it or send the form. The [input](#input) page shows how to change the text. Say in the label that a group is required.',
  ],
};
