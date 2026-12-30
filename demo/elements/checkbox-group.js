import '@zovorap/web-elements/components/zwe-checkbox.js';
import '@zovorap/web-elements/components/zwe-checkbox-group.js';

export default {
  id: 'checkbox-group',
  title: 'Checkbox group',
  summary:
    'Lets people choose any number of options. Each option is a [checkbox](#checkbox).',
  tags: ['zwe-checkbox-group', 'zwe-checkbox'],
  // The checkbox has its own page.
  referenceTags: ['zwe-checkbox-group'],
  hiddenOptions: ['zwe-checkbox.isIndeterminate', 'zwe-checkbox.labelPosition'],
  eventsHint: 'Check a box to see the events.',

  playground: `
<zwe-checkbox-group label="Toppings" name="toppings" select-all-label="All toppings">
  <zwe-checkbox value="tomato" label="Tomato" is-checked></zwe-checkbox>
  <zwe-checkbox value="olives" label="Olives"></zwe-checkbox>
  <zwe-checkbox value="mushrooms" label="Mushrooms"></zwe-checkbox>
</zwe-checkbox-group>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-checkbox-size': '1.25rem',
  },

  examples: [
    {
      title: 'Select all',
      text: 'With `select-all-label`, the group gets a checkbox above the others that checks or unchecks all of them. It shows a square while only some are checked, and leaves disabled ones alone.',
      html: `
<zwe-checkbox-group label="Send me" select-all-label="Everything">
  <zwe-checkbox value="orders" label="Order updates" is-checked></zwe-checkbox>
  <zwe-checkbox value="offers" label="Offers"></zwe-checkbox>
  <zwe-checkbox value="security" label="Security alerts" is-checked is-disabled></zwe-checkbox>
</zwe-checkbox-group>`,
    },
    {
      title: 'In a row, with rich labels',
      text: 'Use `orientation="row"` for a few short options. A label can hold other tags, such as a count.',
      html: `
<zwe-checkbox-group label="Color" orientation="row">
  <zwe-checkbox value="red" is-checked>Red <small>12</small></zwe-checkbox>
  <zwe-checkbox value="blue">Blue <small>8</small></zwe-checkbox>
  <zwe-checkbox value="gray">Gray <small>3</small></zwe-checkbox>
</zwe-checkbox-group>`,
    },
    {
      title: 'As buttons',
      text: 'With `variant="buttons"`, the options look like buttons, and the chosen ones get a check mark. They are in a row and continue on the next line when there is no room.',
      html: `
<zwe-checkbox-group label="Diet" variant="buttons">
  <zwe-checkbox value="vegetarian" is-checked>Vegetarian <small>12</small></zwe-checkbox>
  <zwe-checkbox value="vegan">Vegan <small>8</small></zwe-checkbox>
  <zwe-checkbox value="gluten-free">Gluten-free <small>3</small></zwe-checkbox>
</zwe-checkbox-group>`,
    },
    {
      title: 'As merged buttons',
      text: 'With `variant="merged-buttons"`, there is no gap between the buttons. They go below each other when the group is too narrow for a row. Put the checkboxes directly in the group, without other tags around them. A "select all" is the first button.',
      html: `
<zwe-checkbox-group label="Repeat on" variant="merged-buttons">
  <zwe-checkbox value="friday" label="Friday" is-checked></zwe-checkbox>
  <zwe-checkbox value="saturday" label="Saturday" is-checked></zwe-checkbox>
  <zwe-checkbox value="sunday" label="Sunday"></zwe-checkbox>
</zwe-checkbox-group>`,
    },
    {
      title: 'Small buttons',
      text: 'Use `variant="small-buttons"` where space is tight, such as in a table or a toolbar. The merged ones are `variant="small-merged-buttons"`.',
      html: `
<zwe-checkbox-group label="Diet" variant="small-buttons">
  <zwe-checkbox value="vegetarian" label="Vegetarian" is-checked></zwe-checkbox>
  <zwe-checkbox value="vegan" label="Vegan"></zwe-checkbox>
  <zwe-checkbox value="gluten-free" label="Gluten-free"></zwe-checkbox>
</zwe-checkbox-group>`,
    },
    {
      title: 'In a form',
      text: 'The form sends one entry for every checked box, under the `name` of the group. It also resets the group, and with `is-required` it asks for at least one.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-checkbox-group label="Days" name="day" is-required>
    <zwe-checkbox value="saturday" label="Saturday"></zwe-checkbox>
    <zwe-checkbox value="sunday" label="Sunday"></zwe-checkbox>
  </zwe-checkbox-group>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-checkbox-group label="Days" name="day" is-required>
    <zwe-checkbox value="saturday" label="Saturday"></zwe-checkbox>
    <zwe-checkbox value="sunday" label="Sunday"></zwe-checkbox>
  </zwe-checkbox-group>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'From code',
      text: 'The `value` of a group is an array. Set a new array to change it. `zweChange` only fires for what people do.',
      code: `
const group = document.querySelector('zwe-checkbox-group');

group.value = ['tomato', 'olives'];
group.addEventListener('zweChange', event => {
  console.log(event.detail.value);
});`,
      html: '',
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the next checkbox'],
    ['Space', 'Checks or unchecks the focused checkbox'],
  ],

  accessibility: [
    'Screen readers announce the `label` of the group before its options, and "partially checked" for the square of "select all".',
    'To change the place in the tab order, use the standard `tabindex` attribute on the group. With `-1`, the Tab key skips all of it.',
    'To leave out a visible label, set `label` anyway and hide it with `::part(label) { display: none; }`. Screen readers still announce it.',
    'A missing required choice shows an error below it, when people leave it or send the form. The [input](#input) page shows how to change the text. Say in the label that a group is required.',
  ],
};
