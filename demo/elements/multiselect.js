import '@zovorap/web-elements/components/zwe-multiselect.js';

export default {
  id: 'multiselect',
  title: 'Multiselect',
  summary:
    'Lets people choose any number of options from a menu. For a single one, use a [select](#select).',
  tags: ['zwe-multiselect'],
  eventsHint: 'Choose an option to see the events.',

  playground: `
<zwe-multiselect label="Toppings" name="toppings" select-all-label="All toppings">
  <option value="tomato" selected>Tomato</option>
  <option value="olives">Olives</option>
  <option value="mushrooms">Mushrooms</option>
  <option value="onions">Onions</option>
</zwe-multiselect>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-multiselect-size': '1.25rem',
  },

  examples: [
    {
      title: 'Select all, with a filter',
      text: 'With `select-all-label`, the first line selects all options. It shows a square while only some are selected. With `has-filter`, it only changes the options that people see.',
      html: `
<zwe-multiselect label="Cities" select-all-label="All cities" has-filter has-clear-button>
  <optgroup label="Canada">
    <option selected>Montreal</option>
    <option>Toronto</option>
    <option>Vancouver</option>
  </optgroup>
  <optgroup label="Netherlands">
    <option selected>Amsterdam</option>
    <option>Rotterdam</option>
    <option>Utrecht</option>
  </optgroup>
</zwe-multiselect>`,
    },
    {
      title: 'How much the field shows',
      text: 'The closed field shows up to 2 labels, and then a count. Change that with `max-labels` and `count-label`, where `{count}` becomes the number.',
      html: `
<zwe-multiselect label="Days" max-labels="1" count-label="{count} days">
  <option selected>Friday</option>
  <option selected>Saturday</option>
  <option>Sunday</option>
</zwe-multiselect>`,
    },
    {
      title: 'Only a line below',
      text: 'With `variant="underlined"`, the field has only a bottom border. `formService` sets the look of all fields at once, as on the [input](#input) page.',
      html: `
<zwe-multiselect variant="underlined" label="Sizes">
  <option>Small</option>
  <option>Medium</option>
  <option>Large</option>
</zwe-multiselect>`,
    },
    {
      title: 'Light background',
      text: 'With `variant="filled"`, the field has a light background and no border. It gets a colored line with the focus or an error. `formService` sets the look of all fields at once, as on the [input](#input) page.',
      html: `
<zwe-multiselect variant="filled" label="Sizes">
  <option>Small</option>
  <option>Medium</option>
  <option>Large</option>
</zwe-multiselect>`,
    },
    {
      title: 'From code',
      text: 'The `value` is an array. Set a new array to change it. The `options` can come from code too, as on the [select](#select) page.',
      code: `
const multiselect = document.querySelector('zwe-multiselect');

multiselect.options = [
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
];
multiselect.value = ['red'];
multiselect.addEventListener('zweChange', event => {
  console.log(event.detail.value);
});`,
      html: '',
    },
    {
      title: 'In a form',
      text: 'The form sends one entry for every selected option. With `is-required`, it asks for at least one.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-multiselect name="day" label="Days" is-required>
    <option value="sat">Saturday</option>
    <option value="sun">Sunday</option>
  </zwe-multiselect>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-multiselect name="day" label="Days" is-required>
    <option value="sat">Saturday</option>
    <option value="sun">Sunday</option>
  </zwe-multiselect>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
  ],

  keyboard: [
    ['Enter, Space, Arrow down, Arrow up', 'Opens the menu'],
    ['Arrow down, Arrow up', 'Moves to the next or previous option'],
    ['Home, End', 'Moves to the first or last option, without a filter'],
    ['A letter', 'Moves to an option that starts with it, or filters'],
    ['Enter', 'Selects or unselects the option. The menu stays open'],
    ['Space', 'The same, without a filter'],
    ['Escape', 'Closes the menu. What is selected stays'],
    ['Tab', 'Closes the menu and moves on'],
    ['Delete', 'Empties the field, if it has a clear button'],
  ],

  accessibility: [
    'Always set a `label`. To leave out a visible one, set it anyway and hide it with `zwe-multiselect::part(label) { display: none; }`.',
    'The focus stays in the field, or in the filter, and screen readers announce the option that the arrow keys are at, and whether it is selected.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'For a few options, a [checkbox group](#checkbox-group) is easier, because people see all of them at once.',
  ],
};
