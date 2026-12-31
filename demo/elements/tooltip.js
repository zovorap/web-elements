import '@zovorap/web-elements/components/zwe-pill.js';
import '@zovorap/web-elements/components/zwe-tooltip.js';

const SIDES = [
  ['top-start', 'top', 'top-end'],
  ['bottom-start', 'bottom', 'bottom-end'],
  ['start-top', 'start', 'start-bottom'],
  ['end-top', 'end', 'end-bottom'],
];

const placementBox = placement => `
  <zwe-tooltip content="This text is long enough to show which edges line up" placement="${placement}" style="--zwe-tooltip-width: 11rem">
    <zwe-pill>${placement}</zwe-pill>
  </zwe-tooltip>`;

export default {
  id: 'tooltip',
  title: 'Tooltip',
  summary:
    'A short explanation of something on the page, on an icon next to it. It shows on hover, on keyboard focus and on a tap. What explains itself needs no tooltip.',
  tags: ['zwe-tooltip'],

  playground: `
<div style="display: grid; place-items: center; min-height: 200px">
  <zwe-tooltip content="They pay for the help desk and the payment provider">
    <span>Service costs <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
  </zwe-tooltip>
</div>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-tooltip-width': '20rem',
  },

  examples: [
    {
      title: 'On a field',
      text: 'All form elements have a `tooltip` of their own, which shows on an icon next to the label. So they need no `zwe-tooltip` around them. The [input](#input) page has more examples.',
      html: `
<zwe-input name="iban" label="Account number" tooltip="You find it at the top of your bank statement"></zwe-input>`,
    },
    {
      title: 'On a text',
      text: 'Put the tooltip around a text together with its icon, so that people can point at all of it. The keyboard can reach it too then, and on touch screens a tap shows the tooltip. Words in a sentence can also have one without an icon.',
      html: `
<zwe-tooltip content="Monday to Friday, except on public holidays">
  <span>Delivery times <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
</zwe-tooltip>
<p>
  Delivered within
  <zwe-tooltip content="Monday to Friday, except on public holidays"><span style="text-decoration: underline dotted">3 working days</span></zwe-tooltip>.
</p>`,
    },
    {
      title: 'HTML from a string',
      text: '`content` can also have links, lists and other simple HTML. It keeps the same safe tags as a [toast](#toast). The tooltip stays while people go to a link, with the mouse or with the Tab key. Escape anything that a user typed, at least each `&` and `<`: without that, a part of it can disappear, and it could use your classes or link to a bad site.',
      html: `
<div class="row">
  <zwe-tooltip content="<b>Strong password</b><ul><li>At least 12 characters</li><li>A digit, such as <code>7</code></li></ul><p><a href='#tooltip'>Read more</a></p>">
    <span>What a strong password is <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
  </zwe-tooltip>
</div>`,
      code: `
<zwe-tooltip>
  <span>What a strong password is <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
</zwe-tooltip>

<script>
  document.querySelector('zwe-tooltip').content = \`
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
  <zwe-tooltip content="Everyone with the link can read it then. You can undo this for 30 days.">
    <zwe-icon name="circle-question-mark-solid"></zwe-icon>
  </zwe-tooltip>
</div>
<div class="row">
  <button class="zwe-button --secondary" type="button" disabled>Close account</button>
  <zwe-tooltip content="You still have an open order. You can close your account after it arrives.">
    <zwe-icon name="circle-question-mark-solid"></zwe-icon>
  </zwe-tooltip>
</div>`,
    },
    {
      title: 'Placement',
      text: 'The first word of `placement` is the side. The second one says which edges line up, and without it the tooltip is in the middle. It moves to another side when there is no room, and follows its element when the page scrolls. `start` and `end` switch sides in right-to-left text.',
      html: SIDES.map(
        side => `<div class="row">${side.map(placementBox).join('')}</div>`,
      ).join(''),
      code: `
<zwe-tooltip content="In the middle above the text" placement="top">
  <zwe-pill>top</zwe-pill>
</zwe-tooltip>

<zwe-tooltip content="Starts where the text starts" placement="top-start">
  <zwe-pill>top-start</zwe-pill>
</zwe-tooltip>

<zwe-tooltip content="After the text, with the tops at the same height" placement="end-top">
  <zwe-pill>end-top</zwe-pill>
</zwe-tooltip>`,
    },
    {
      title: 'Distance',
      text: 'Set `distance` to the number of pixels between the element and the tooltip, 6 by default. With a negative number, the tooltip overlaps the element, and clicks there still go to the element. It does not overlap when it has to move to another side: there, the default distance is used instead of a negative one.',
      html: `
<div class="row">
  <zwe-tooltip content="Close to it" distance="0">
    <zwe-pill>0</zwe-pill>
  </zwe-tooltip>
  <zwe-tooltip content="Further away" distance="20">
    <zwe-pill>20</zwe-pill>
  </zwe-tooltip>
  <zwe-tooltip content="Over the edge" distance="-10">
    <zwe-pill>-10</zwe-pill>
  </zwe-tooltip>
</div>`,
      code: `
<zwe-tooltip content="Close to it" distance="0">
  <zwe-pill>0</zwe-pill>
</zwe-tooltip>

<zwe-tooltip content="Further away" distance="20">
  <zwe-pill>20</zwe-pill>
</zwe-tooltip>

<zwe-tooltip content="Over the edge" distance="-10">
  <zwe-pill>-10</zwe-pill>
</zwe-tooltip>`,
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
<zwe-tooltip class="plum" content="We only use it to send your receipt">
  <span>Why we ask for your email address <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
</zwe-tooltip>`,
    },
    {
      title: 'On a button',
      text: 'This is not a best practice: put an icon with the tooltip next to the button instead. But if a button has one, it shows on touch screens when people touch and hold the button. That does not run the action of the button, so the number only goes up with a tap.',
      html: `
<div class="row">
  <zwe-tooltip content="Everyone can see how many likes there are">
    <button class="zwe-button --secondary" type="button" onclick="this.closest('.row').querySelector('output').value++">Like</button>
  </zwe-tooltip>
  <span>Likes: <output>0</output></span>
</div>`,
      code: `
<zwe-tooltip content="Everyone can see how many likes there are">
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
    'For a form element, use its own `tooltip`. An icon that you put in the label yourself becomes a part of what screen readers call the field.',
    'Touch screens have no hover. There, a tap on an icon or a text shows the tooltip, and fields that people type in show it while they have the focus. A button shows it when people touch and hold it, and that does not run its action. Links never show it, because phones have their own menu there.',
    'Screen readers get only the text of the `content`, without its tags. People can go to its links with the Tab key, and Escape brings them back.',
    'A click does not hide the tooltip, but it goes away when the element opens a dialog or its own menu.',
    'The tooltip stays while the pointer is on it, so people who zoom in can read all of it.',
    'For people who ask their system for reduced motion, it does not fade in.',
  ],
};
