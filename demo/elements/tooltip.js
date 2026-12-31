import '@zovorap/web-elements/components/zwe-tooltip.js';

const SIDES = [
  ['top-start', 'top', 'top-end'],
  ['bottom-start', 'bottom', 'bottom-end'],
  ['start-top', 'start', 'start-bottom'],
  ['end-top', 'end', 'end-bottom'],
];

const placementIcon = placement => `
  <zwe-tooltip text="This text is long enough to show which edges line up" placement="${placement}" style="--zwe-tooltip-width: 11rem">
    <span>${placement} <zwe-icon name="circle-question-mark"></zwe-icon></span>
  </zwe-tooltip>`;

export default {
  id: 'tooltip',
  title: 'Tooltip',
  summary:
    'A short explanation of something on the page, on an icon next to it. It shows on hover, on keyboard focus and on a tap. What explains itself needs no tooltip.',
  tags: ['zwe-tooltip'],

  playground: `
<div style="display: grid; place-items: center; min-height: 200px">
  <zwe-tooltip text="They pay for the help desk and the payment provider">
    <span>Service costs <zwe-icon name="circle-question-mark"></zwe-icon></span>
  </zwe-tooltip>
</div>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-tooltip-width': '20rem',
  },

  examples: [
    {
      title: 'On a field',
      text: 'The tooltip of a field goes on an icon in its label, and not on the field itself. A click on the icon does not go to the field.',
      html: `
<zwe-input name="iban">
  Account number
  <zwe-tooltip text="You find it at the top of your bank statement">
    <zwe-icon name="circle-question-mark"></zwe-icon>
  </zwe-tooltip>
</zwe-input>`,
    },
    {
      title: 'On a text',
      text: 'Put the tooltip around a text together with its icon, so that people can point at all of it. The keyboard can reach it too then, and on touch screens a tap shows the tooltip. Words in a sentence can also have one without an icon.',
      html: `
<zwe-tooltip text="Monday to Friday, except on public holidays">
  <span>Delivery times <zwe-icon name="circle-question-mark"></zwe-icon></span>
</zwe-tooltip>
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
    <span>What a strong password is <zwe-icon name="circle-question-mark"></zwe-icon></span>
  </zwe-tooltip>
</div>`,
      code: `
<zwe-tooltip>
  <span>What a strong password is <zwe-icon name="circle-question-mark"></zwe-icon></span>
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
      title: 'Next to a button',
      text: 'A button that explains itself needs no tooltip. If one does need an explanation, put an icon with the tooltip next to it, and not the tooltip on the button. The icon also works on touch screens and with the keyboard, even when the button is disabled. A button with only an icon needs an `aria-label`, so that it has a name for screen readers.',
      html: `
<div class="row">
  <button class="zwe-button --primary" type="button">Publish</button>
  <zwe-tooltip text="Everyone with the link can read it then. You can undo this for 30 days.">
    <zwe-icon name="circle-question-mark"></zwe-icon>
  </zwe-tooltip>
</div>
<div class="row">
  <button class="zwe-button --secondary" type="button" disabled>Close account</button>
  <zwe-tooltip text="You still have an open order. You can close your account after it arrives.">
    <zwe-icon name="circle-question-mark"></zwe-icon>
  </zwe-tooltip>
</div>`,
    },
    {
      title: 'Placement',
      text: 'The first word of `placement` is the side. The second one says which edges line up, and without it the tooltip is in the middle. It moves to another side when there is no room, and follows its element when the page scrolls. `start` and `end` switch sides in right-to-left text.',
      html: SIDES.map(
        side => `<div class="row">${side.map(placementIcon).join('')}</div>`,
      ).join(''),
      code: `
<zwe-tooltip text="In the middle above the text and its icon" placement="top">
  <span>top <zwe-icon name="circle-question-mark"></zwe-icon></span>
</zwe-tooltip>

<zwe-tooltip text="Starts where the text starts" placement="top-start">
  <span>top-start <zwe-icon name="circle-question-mark"></zwe-icon></span>
</zwe-tooltip>

<zwe-tooltip text="After the icon, with the tops at the same height" placement="end-top">
  <span>end-top <zwe-icon name="circle-question-mark"></zwe-icon></span>
</zwe-tooltip>`,
    },
    {
      title: 'Distance',
      text: 'Set `distance` to the number of pixels between the element and the tooltip, 6 by default. With a negative number, the tooltip overlaps the element, and clicks there still go to the element. It does not overlap when it has to move to another side: there, the default distance is used instead of a negative one.',
      html: `
<div class="row">
  <zwe-tooltip text="Close to it" distance="0">
    <span>0 <zwe-icon name="circle-question-mark"></zwe-icon></span>
  </zwe-tooltip>
  <zwe-tooltip text="Further away" distance="20">
    <span>20 <zwe-icon name="circle-question-mark"></zwe-icon></span>
  </zwe-tooltip>
  <zwe-tooltip text="Over the edge" distance="-10">
    <span>-10 <zwe-icon name="circle-question-mark"></zwe-icon></span>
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
<zwe-tooltip class="plum" text="We only use it to send your receipt">
  <span>Why we ask for your email address <zwe-icon name="circle-question-mark"></zwe-icon></span>
</zwe-tooltip>`,
    },
    {
      title: 'On a button',
      text: 'This is not a best practice: put an icon with the tooltip next to the button instead. But if a button has one, it shows on touch screens when people touch and hold the button. That does not run the action of the button, so the number only goes up with a tap.',
      html: `
<div class="row">
  <zwe-tooltip text="Everyone can see how many likes there are">
    <button class="zwe-button --secondary" type="button" onclick="this.closest('.row').querySelector('output').value++">Like</button>
  </zwe-tooltip>
  <span>Likes: <output>0</output></span>
</div>`,
      code: `
<zwe-tooltip text="Everyone can see how many likes there are">
  <button class="zwe-button --secondary" type="button">Like</button>
</zwe-tooltip>`,
    },
  ],

  keyboard: [
    ['Tab', 'Shows the tooltip of the element that gets the focus'],
    ['Tab', 'Moves on to a link in the tooltip, if there is one'],
    ['Escape', 'Hides the tooltip, but does not close a dialog around it'],
  ],

  accessibility: [
    'Only use a tooltip for something that needs an explanation or a link to the documentation, and put it on an icon next to that. Buttons and fields that explain themselves need none. Say what people can not do without in the page itself.',
    'Screen readers read the text after the name of the element. If a button has no name, the text becomes its name, but better give a button with only an icon an `aria-label` and no tooltip.',
    'If the element has its own `aria-describedby` or `aria-description`, screen readers read that instead.',
    'An icon or a text with a tooltip gets a `tabindex`, so that the keyboard can reach it. Screen readers read the text as the name of an icon, or after its `label`.',
    'An icon inside the label of a field is also a part of what screen readers call the field. Put it next to the element if the text is long.',
    'Touch screens have no hover. There, a tap on an icon or a text shows the tooltip, and fields that people type in show it while they have the focus. A button shows it when people touch and hold it, and that does not run its action. Links never show it, because phones have their own menu there.',
    'With `html`, screen readers get only the text of it. People can go to its links with the Tab key, and Escape brings them back.',
    'A click does not hide the tooltip, but it goes away when the element opens a dialog or its own menu.',
    'The tooltip stays while the pointer is on it, so people who zoom in can read all of it.',
    'For people who ask their system for reduced motion, it does not fade in.',
  ],
};
