import '@zovorap/web-elements/components/zwe-select.js';

export default {
  id: 'select',
  title: 'Select',
  summary:
    'Lets people choose one option from a menu. For any number of options, use a [multiselect](#multiselect).',
  tags: ['zwe-select'],
  eventsHint: 'Choose an option to see the events.',

  playground: `
<zwe-select label="Country" name="country" placeholder="Choose a country">
  <option value="be">Belgium</option>
  <option value="ca">Canada</option>
  <option value="nl">Netherlands</option>
  <option value="no">Norway</option>
</zwe-select>`,

  examples: [
    {
      title: 'Groups and disabled options',
      text: "Use the browser's own `option` and `optgroup` tags. The one with `selected` is chosen at the start.",
      html: `
<zwe-select label="Meal">
  <optgroup label="Warm">
    <option value="soup" selected>Soup</option>
    <option value="pasta">Pasta</option>
  </optgroup>
  <optgroup label="Cold">
    <option value="salad">Salad</option>
    <option value="sushi" disabled>Sushi (sold out)</option>
  </optgroup>
</zwe-select>`,
    },
    {
      title: 'Filter and clear button',
      text: 'With `has-filter`, people can search in a long list. With `has-clear-button`, they can empty the field again.',
      html: `
<zwe-select label="City" has-filter has-clear-button>
  <option>Amsterdam</option>
  <option>Antwerp</option>
  <option>Bergen</option>
  <option>Brussels</option>
  <option>Montreal</option>
  <option>Oslo</option>
  <option selected>Rotterdam</option>
  <option>Toronto</option>
  <option>Utrecht</option>
  <option>Vancouver</option>
</zwe-select>`,
    },
    {
      title: 'Only a line below',
      text: 'With `variant="underlined"`, the field has only a bottom border. `formService` sets the look of all fields at once, as on the [input](#input) page.',
      html: `
<zwe-select variant="underlined" label="Size">
  <option>Small</option>
  <option>Medium</option>
  <option>Large</option>
</zwe-select>`,
    },
    {
      title: 'Light background',
      text: 'With `variant="filled"`, the field has a light background and no border. It gets a colored line with the focus or an error. `formService` sets the look of all fields at once, as on the [input](#input) page.',
      html: `
<zwe-select variant="filled" label="Size">
  <option>Small</option>
  <option>Medium</option>
  <option>Large</option>
</zwe-select>`,
    },
    {
      title: 'Options from code',
      text: 'Set `options` to a list instead of using tags. `zweChange` only fires for what people do.',
      code: `
const select = document.querySelector('zwe-select');

select.options = [
  { value: 'ca', label: 'Canada' },
  {
    label: 'Europe',
    options: [
      { value: 'nl', label: 'Netherlands' },
      { value: 'no', label: 'Norway', isDisabled: true },
    ],
  },
];
select.value = 'nl';
select.addEventListener('zweChange', event => {
  console.log(event.detail.value);
});`,
      html: '',
    },
    {
      title: 'In a form',
      text: 'The form sends the `value` of the option. With `is-required`, people have to choose one.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-select name="color" label="Color" is-required>
    <option value="red">Red</option>
    <option value="blue">Blue</option>
  </zwe-select>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-select name="color" label="Color" is-required>
    <option value="red">Red</option>
    <option value="blue">Blue</option>
  </zwe-select>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Disabled',
      text: "People can't open it, and the form leaves it out.",
      html: `
<zwe-select label="Country" is-disabled>
  <option selected>Canada</option>
</zwe-select>`,
    },
  ],

  keyboard: [
    ['Enter, Space, Arrow down, Arrow up', 'Opens the menu'],
    ['Arrow down, Arrow up', 'Moves to the next or previous option'],
    ['Home, End', 'Moves to the first or last option, without a filter'],
    ['A letter', 'Moves to an option that starts with it, or filters'],
    ['Enter', 'Chooses the option and closes the menu'],
    ['Space', 'The same, without a filter'],
    ['Escape', 'Closes the menu without a change'],
    ['Tab', 'Closes the menu and moves on'],
    ['Delete', 'Empties the field, if it has a clear button'],
  ],

  accessibility: [
    'Always set a `label`. To leave out a visible one, set it anyway and hide it with `zwe-select::part(label) { display: none; }`.',
    'The focus stays in the field, or in the filter, and screen readers announce the option that the arrow keys are at.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'A missing required choice shows an error below it, when people leave it or send the form. The [input](#input) page shows how to change the text.',
    'For a few short options, a [radio group](#radio-group) is easier, because people see all of them at once.',
  ],
};
