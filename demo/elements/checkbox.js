import '@zovorap/web-elements/components/zwe-checkbox.js';

export default {
  id: 'checkbox',
  title: 'Checkbox',
  summary:
    'Lets people turn one thing on or off. For several options, use a [checkbox group](#checkbox-group).',
  tags: ['zwe-checkbox'],
  eventsHint: 'Check the box to see the events.',

  playground: `
<zwe-checkbox name="news" label="Send me the newsletter" is-checked></zwe-checkbox>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-checkbox-size': '1.25rem',
  },

  examples: [
    {
      title: 'Label first',
      text: 'With `label-position="start"`, the label comes before the box. Make the checkbox as wide as its container to line up the boxes at the end.',
      html: `
<style>
  .chores zwe-checkbox {
    inline-size: 100%;
  }
</style>
<div class="card chores">
  <zwe-checkbox label="Water the plants" label-position="start" is-checked></zwe-checkbox>
  <zwe-checkbox label="Feed the cat" label-position="start"></zwe-checkbox>
  <zwe-checkbox label="Take out the trash" label-position="start"></zwe-checkbox>
</div>`,
    },
    {
      title: 'Rich label',
      text: 'Put text and links inside the tag when `label` is not enough. A click on a link opens it and leaves the box as it is.',
      html: `
<zwe-checkbox name="terms">
  I agree to the <a href="#checkbox">terms of use</a>
</zwe-checkbox>`,
    },
    {
      title: 'Explanation next to the label',
      text: 'With `tooltip`, there is an icon next to the label. A click on the icon leaves the box as it is.',
      html: `
<zwe-checkbox label="Remember this device" tooltip="We do not ask for a code here for 30 days"></zwe-checkbox>`,
    },
    {
      title: 'In a form',
      text: 'While the box is checked, the form sends its `value` under its `name`. With `is-required`, the form can only be sent when it is checked.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-checkbox name="terms" value="accepted" label="I agree to the terms" is-required></zwe-checkbox>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-checkbox name="terms" value="accepted" label="I agree to the terms" is-required></zwe-checkbox>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Partly checked',
      text: 'With `is-indeterminate`, the box shows a square. Use it when one checkbox stands for several others, for example above a table. A [checkbox group](#checkbox-group) does this for you.',
      html: `
<zwe-checkbox label="All rows" is-indeterminate></zwe-checkbox>`,
    },
    {
      title: 'Disabled',
      text: "People can't change a disabled checkbox, and the form leaves it out.",
      html: `
<div class="row">
  <zwe-checkbox label="Off" is-disabled></zwe-checkbox>
  <zwe-checkbox label="On" is-checked is-disabled></zwe-checkbox>
</div>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and size are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-checkbox-active-color: #7a2f6b;
    --zwe-checkbox-mark-color: #ffd84d;
    --zwe-checkbox-size: 1.75rem;
  }
</style>
<zwe-checkbox class="plum" label="Gift wrap" is-checked></zwe-checkbox>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the checkbox'],
    ['Space', 'Checks or unchecks it'],
  ],

  accessibility: [
    'The box is a real checkbox of the browser, with its label next to it. The label can be clicked too.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'To leave out a visible label, for example in a table, set `label` anyway and hide it with `zwe-checkbox::part(label) { display: none; }`. Screen readers still announce it.',
    'Screen readers announce "partially checked" for the square.',
    'A missing required choice shows an error below it, when people leave it or send the form. The [input](#input) page shows how to change the text.',
  ],
};
