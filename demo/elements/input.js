import '@zovorap/web-elements/components/zwe-input.js';

export default {
  id: 'input',
  title: 'Input',
  summary:
    'A field for one line of text, a number, or a text with a fixed pattern, such as a date. For longer texts, use a [textarea](#textarea).',
  tags: ['zwe-input'],
  eventsHint: 'Type something to see the events.',

  playground: `
<zwe-input label="Name" name="name" placeholder="First and last name" icon="user" has-clear-button></zwe-input>`,

  examples: [
    {
      title: 'Types',
      text: 'The `type` gives phones the right keyboard, and an `email` and a `url` are checked.',
      html: `
<zwe-input type="email" label="Email" autocomplete="email" icon="mail"></zwe-input>
<zwe-input type="password" label="Password" autocomplete="current-password" icon="lock"></zwe-input>
<zwe-input type="search" label="Search" icon="search" icon-position="end"></zwe-input>`,
    },
    {
      title: 'Number',
      text: 'With `type="number"`, people can only type a number. When they leave the field, it goes to the nearest one between `min` and `max`, and gets its decimals. For negative numbers, set a `min` below 0, because phones then show keys with a minus.',
      html: `
<zwe-input type="number" label="Guests" min="1" max="12" fraction-digits="0" value="2"></zwe-input>
<zwe-input type="number" label="Price" currency="EUR" min="0" value="12.5"></zwe-input>`,
    },
    {
      title: 'Decimals',
      text: 'By default, a number always gets 2 decimals, or as many as `fraction-digits` says. With `max-fraction-digits`, it only gets the ones it needs: with 2, 5 stays 5, and 5.555 becomes 5.56. Set both to always show some and allow more, for example for prices below a cent.',
      html: `
<zwe-input type="number" label="Always 1" fraction-digits="1" value="5"></zwe-input>
<zwe-input type="number" label="Up to 2" max-fraction-digits="2" value="5"></zwe-input>
<zwe-input type="number" label="From 2 to 4" currency="EUR" min="0" fraction-digits="2" max-fraction-digits="4" value="5"></zwe-input>`,
    },
    {
      title: 'Steps',
      text: 'In a number field, the arrow up and down keys change the number by one `step`, which is 1 by default. So do the two arrow buttons, which people can hold to go on. They are faded until the field is hovered or has the focus, but not on touch screens. The steps start at `min`, or else at 0, and people can still type a number between them.',
      html: `
<zwe-input type="number" label="Guests" min="1" max="12" fraction-digits="0" value="2"></zwe-input>
<zwe-input type="number" label="Weight" min="0" step="0.1" fraction-digits="1" value="0.2" has-clear-button></zwe-input>
<zwe-input variant="underlined" type="number" label="Budget" currency="EUR" min="0" step="50" value="100"></zwe-input>`,
    },
    {
      title: 'Mask',
      text: 'In a `mask`, `9` is a digit, `a` a letter and `*` either of them. Everything after `?` is optional. An incomplete text is removed when people leave the field, and `zweComplete` fires as soon as it is complete.',
      html: `
<zwe-input label="Date" mask="99/99/9999" mask-placeholder="dd/mm/yyyy" placeholder="dd/mm/yyyy" icon="calendar" icon-position="end"></zwe-input>
<zwe-input label="Phone" mask="(999) 999-9999? x99999"></zwe-input>
<zwe-input label="Duration" mask="99:99:99" mask-placeholder="0" placeholder="hh:mm:ss"></zwe-input>`,
    },
    {
      title: 'Only a line below',
      text: 'With `variant="underlined"`, the field has only a bottom border. To give all fields of your app this look, set it once with `formService`. The `variant` of a single field wins over that, so `variant="outlined"` brings back the full border.',
      html: `
<zwe-input variant="underlined" label="City" placeholder="Where do you live?"></zwe-input>
<zwe-input variant="underlined" type="search" label="Search" icon="search" has-clear-button value="Shoes"></zwe-input>`,
      code: `
<zwe-input variant="underlined" label="City" placeholder="Where do you live?"></zwe-input>
<zwe-input variant="underlined" type="search" label="Search" icon="search" has-clear-button value="Shoes"></zwe-input>

<script type="module">
  import { formService } from '@zovorap/web-elements';

  // For all fields.
  formService.configure({ fieldVariant: 'underlined' });
</script>`,
    },
    {
      title: 'Light background',
      text: 'With `variant="filled"`, the field has a light background and no border. It gets a colored line with the focus or an error. For all fields of your app, use `formService` as above.',
      html: `
<zwe-input variant="filled" label="City" placeholder="Where do you live?"></zwe-input>
<zwe-input variant="filled" type="search" label="Search" icon="search" has-clear-button value="Shoes"></zwe-input>`,
    },
    {
      title: 'Explanation next to the label',
      text: 'With `tooltip`, there is a question mark icon next to the label, which shows the text on hover, on keyboard focus and on a tap. It can have a link and other simple HTML. All form elements have it. Only use it for a field that needs an explanation.',
      html: `
<zwe-input label="Account number" tooltip="You find it at the top of your bank statement"></zwe-input>
<zwe-input label="Tax number" tooltip="It has 9 digits. <a href='#tooltip'>Where to find it</a>"></zwe-input>`,
    },
    {
      title: 'Your own icon next to the label',
      text: 'From code, `tooltip` can also be an object with a `content` and an `icon`. The icon is HTML, so it can be a `zwe-icon` or the icon of another library, with its own classes.',
      html: `
<zwe-input id="voucher" label="Voucher"></zwe-input>`,
      code: `
<zwe-input label="Voucher"></zwe-input>

<script>
  document.querySelector('zwe-input').tooltip = {
    content: 'You find it on the back of your gift card',
    icon: '<zwe-icon name="info"></zwe-icon>',
    // Or for example: '<i class="fa-solid fa-circle-info"></i>'
  };
</script>`,
      setUp: view => {
        view.querySelector('#voucher').tooltip = {
          content: 'You find it on the back of your gift card',
          icon: '<zwe-icon name="info"></zwe-icon>',
        };
      },
    },
    {
      title: 'Counter',
      text: "With `has-counter`, people see how much they typed. They can go over `max-length`, for example to shorten a text that they pasted, but then the form can't be sent.",
      html: `
<zwe-input label="Title" max-length="20" has-counter value="A title that is too long"></zwe-input>`,
    },
    {
      title: 'In a form',
      text: 'An error shows up when people leave the field or send the form, and goes away when the text is right. Enter sends the form.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-input name="name" label="Name" is-required></zwe-input>
  <zwe-input name="email" type="email" label="Email" is-required></zwe-input>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-input name="name" label="Name" is-required></zwe-input>
  <zwe-input name="email" type="email" label="Email" is-required></zwe-input>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Your own errors',
      text: 'Show what a server answered with `errors`. It stays until you remove it. From code, it can also be a list.',
      html: `
<zwe-input label="User name" value="anna" errors="This name is already taken."></zwe-input>`,
    },
    {
      title: 'Error texts',
      text: 'Change the texts of one element with `errorMessages`, or of all form elements with `formService`, for example to translate them.',
      code: `
import { formService } from '@zovorap/web-elements';

formService.configure({
  errorMessages: {
    required: 'Vul dit veld in.',
    max: 'Vul {max} of minder in.',
  },
});

const input = document.querySelector('zwe-input');
input.errorMessages = { required: 'We need your name.' };`,
      html: '',
    },
    {
      title: 'Disabled and read-only',
      text: "People can't change either of them. They can still select a read-only text, and only that one is sent with the form.",
      html: `
<zwe-input label="Disabled" value="Not sent" is-disabled></zwe-input>
<zwe-input label="Read-only" value="Sent" is-readonly></zwe-input>`,
    },
    {
      title: 'Your own style',
      text: 'Colors are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .voucher {
    --zwe-input-active-border-color: #7a2f6b;
    --zwe-input-border-color: #b98bb0;
  }
  .voucher::part(box) {
    border-radius: 2rem;
  }
</style>
<zwe-input class="voucher" label="Voucher" placeholder="Code"></zwe-input>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the field'],
    ['Enter', 'Sends the form around it'],
    ['Arrow up and down', 'Change a number by one step'],
    ['Escape', 'Takes back what is typed, in a field with a mask'],
  ],

  accessibility: [
    'Always set a `label`. A placeholder is not enough, because it is gone as soon as people type.',
    'To leave out a visible label, set `label` anyway and hide it with `zwe-input::part(label) { display: none; }`. Screen readers still announce it.',
    'The icon of a `tooltip` is a stop of its own for the Tab key, before the field. Screen readers read its text there, and it does not change the name of the field.',
    'Errors and the counter belong to the field, so screen readers announce them with it. After a failed submit, the focus goes to the first error.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'The clear button and the arrow buttons are not in the tab order, because the keyboard can already do the same.',
    'Screen readers announce a number field as one that the arrow keys change, with its `min` and `max`. Translate the names of the buttons with `clear-label`, `decrease-label` and `increase-label`.',
  ],
};
