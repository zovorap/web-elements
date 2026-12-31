import '@zovorap/web-elements/components/zwe-tooltip.js';

const SIDES = [
  ['top-start', 'top', 'top-end'],
  ['bottom-start', 'bottom', 'bottom-end'],
  ['start-top', 'start', 'start-bottom'],
  ['end-top', 'end', 'end-bottom'],
];

const placementButton = placement => `
  <zwe-tooltip text="This text is long enough to show which edges line up" placement="${placement}" style="--zwe-tooltip-width: 11rem">
    <button class="zwe-button --tertiary --small" type="button">${placement}</button>
  </zwe-tooltip>`;

export default {
  id: 'tooltip',
  title: 'Tooltip',
  summary:
    'A short text about anything on the page, such as a button, a field or an icon. It shows on hover and on keyboard focus.',
  tags: ['zwe-tooltip'],

  playground: `
<div style="display: grid; place-items: center; min-height: 200px">
  <zwe-tooltip text="Only you can see your drafts">
    <button class="zwe-button --secondary" type="button">Save draft</button>
  </zwe-tooltip>
</div>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-tooltip-width': '20rem',
  },

  examples: [
    {
      title: 'Question mark next to a label',
      text: 'The tooltip works on anything, also on an icon or a text. The keyboard can reach those too then, and on touch screens a tap shows the tooltip. Inside a label, a click on the icon does not go to the field.',
      html: `
<zwe-input name="iban">
  Account number
  <zwe-tooltip text="You find it at the top of your bank statement">
    <zwe-icon name="circle-question-mark"></zwe-icon>
  </zwe-tooltip>
</zwe-input>
<p>
  Delivered within
  <zwe-tooltip text="Monday to Friday, except on public holidays"><span style="text-decoration: underline dotted">3 working days</span></zwe-tooltip>.
</p>`,
    },
    {
      title: 'HTML from a string',
      text: 'Set `html` instead of `text` for links, lists and other simple HTML. It keeps the same safe tags as a [toast](#toast). The tooltip stays while people go to a link, with the mouse or with the Tab key. Use `text` for anything that a user typed: in `html`, it could still use your classes and link to a bad site.',
      html: `
<div class="row">
  <zwe-tooltip html="<b>Strong password</b><ul><li>At least 12 characters</li><li>A digit, such as <code>7</code></li></ul><p><a href='#tooltip'>Read more</a></p>">
    <zwe-icon name="circle-question-mark"></zwe-icon>
  </zwe-tooltip>
</div>`,
      code: `
<zwe-tooltip>
  <zwe-icon name="circle-question-mark"></zwe-icon>
</zwe-tooltip>

<script>
  document.querySelector('zwe-tooltip').html = \`
    <b>Strong password</b>
    <ul>
      <li>At least 12 characters</li>
      <li>A digit, such as <code>7</code></li>
    </ul>
    <p><a href="/help/passwords">Read more</a></p>\`;
</script>`,
    },
    {
      title: 'Buttons with only an icon',
      text: 'The text also becomes the name of the button for screen readers, so you do not have to write it twice. When one tooltip is open, the next one shows right away.',
      html: `
<div class="row">
  <zwe-tooltip text="Copy">
    <button class="zwe-button --text" type="button"><zwe-icon name="copy"></zwe-icon></button>
  </zwe-tooltip>
  <zwe-tooltip text="Edit">
    <button class="zwe-button --text" type="button"><zwe-icon name="pencil"></zwe-icon></button>
  </zwe-tooltip>
  <zwe-tooltip text="Delete">
    <button class="zwe-button --text" type="button"><zwe-icon name="trash"></zwe-icon></button>
  </zwe-tooltip>
</div>`,
    },
    {
      title: 'Placement',
      text: 'The first word of `placement` is the side. The second one says which edges line up, and without it the tooltip is in the middle. It moves to another side when there is no room, and follows the button when the page scrolls. `start` and `end` switch sides in right-to-left text.',
      html: SIDES.map(
        side => `<div class="row">${side.map(placementButton).join('')}</div>`,
      ).join(''),
      code: `
<zwe-tooltip text="In the middle above the button" placement="top">
  <button class="zwe-button --tertiary" type="button">top</button>
</zwe-tooltip>

<zwe-tooltip text="Starts where the button starts" placement="top-start">
  <button class="zwe-button --tertiary" type="button">top-start</button>
</zwe-tooltip>

<zwe-tooltip text="After the button, with the tops at the same height" placement="end-top">
  <button class="zwe-button --tertiary" type="button">end-top</button>
</zwe-tooltip>`,
    },
    {
      title: 'Distance',
      text: 'Set `distance` to the number of pixels between the element and the tooltip, 6 by default. With a negative number, the tooltip overlaps the element, and clicks there still go to the element. It does not overlap when it has to move to another side: there, the default distance is used instead of a negative one.',
      html: `
<div class="row">
  <zwe-tooltip text="Close to it" distance="0">
    <button class="zwe-button --tertiary" type="button">0</button>
  </zwe-tooltip>
  <zwe-tooltip text="Further away" distance="20">
    <button class="zwe-button --tertiary" type="button">20</button>
  </zwe-tooltip>
  <zwe-tooltip text="Over the edge" distance="-10">
    <button class="zwe-button --tertiary" type="button">-10</button>
  </zwe-tooltip>
</div>`,
    },
    {
      title: 'Fields',
      text: 'It works on the other elements too. The label belongs to the field, so the tooltip would be above it. Here, `placement="top-end"` and a negative `distance` put it next to the label. In a field that people type in, it stays while the field has the focus, also on touch screens.',
      html: `
<zwe-tooltip text="You find it on the back of your card" placement="top-end" distance="-24">
  <zwe-input label="Card code" max-length="3"></zwe-input>
</zwe-tooltip>`,
    },
    {
      title: 'Disabled buttons',
      text: 'The tooltip shows with the mouse, but the keyboard can not reach a disabled button. So say it in the page too if people have to know it.',
      html: `
<div class="row">
  <zwe-tooltip text="There is nothing to send yet">
    <button class="zwe-button --primary" type="button" disabled>Send</button>
  </zwe-tooltip>
</div>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and the largest width are CSS custom properties, and they win over the [theme](#theming). For anything else, style the part with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-tooltip-background: #7a2f6b;
    --zwe-tooltip-color: #fff;
    --zwe-tooltip-width: 12rem;
  }

  .plum::part(tooltip) {
    text-align: center;
  }
</style>
<div class="row">
  <zwe-tooltip class="plum" text="We only use it to send your receipt">
    <button class="zwe-button --secondary" type="button">Why do you ask?</button>
  </zwe-tooltip>
</div>`,
    },
  ],

  keyboard: [
    ['Tab', 'Shows the tooltip of the element that gets the focus'],
    ['Tab', 'Moves on to a link in the tooltip, if there is one'],
    ['Escape', 'Hides the tooltip, but does not close a dialog around it'],
  ],

  accessibility: [
    'Screen readers read the text after the name of the element. If a button has no name, the text becomes its name.',
    'If the element has its own `aria-describedby` or `aria-description`, screen readers read that instead.',
    'An icon or a text with a tooltip gets a `tabindex`, so that the keyboard can reach it. Screen readers read the text as the name of an icon, or after its `label`.',
    'An icon inside the label of a field is also a part of what screen readers call the field. Put it next to the element if the text is long.',
    'Touch screens have no hover. There, a tap on an icon or a text shows the tooltip, and fields that people type in show it while they have the focus. Buttons and links never show it, so do not put something in it that people can not do without.',
    'With `html`, screen readers get only the text of it. People can go to its links with the Tab key, and Escape brings them back.',
    'A click does not hide the tooltip, but it goes away when the element opens a dialog or its own menu.',
    'The tooltip stays while the pointer is on it, so people who zoom in can read all of it.',
    'For people who ask their system for reduced motion, it does not fade in.',
  ],
};
