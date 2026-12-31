import '@zovorap/web-elements/components/zwe-checkbox.js';
import '@zovorap/web-elements/components/zwe-input.js';
import '@zovorap/web-elements/components/zwe-popover.js';
import '@zovorap/web-elements/components/zwe-select.js';
import '@zovorap/web-elements/components/zwe-tooltip.js';

const SIDES = [
  ['top-start', 'top', 'top-end'],
  ['bottom-start', 'bottom', 'bottom-end'],
  ['start-top', 'start', 'start-bottom'],
  ['end-top', 'end', 'end-bottom'],
];

const placementButton = placement => `
  <zwe-popover heading="Placement" placement="${placement}" style="--zwe-popover-width: 13rem">
    <button slot="trigger" class="zwe-button --tertiary --small" type="button">${placement}</button>
    Wide and high enough to show which edges line up.
  </zwe-popover>`;

const PARAGRAPH =
  '<p>You can send back everything within 30 days. Put it in its own box, and keep the receipt of the post office.</p>';

export default {
  id: 'popover',
  title: 'Popover',
  summary:
    'A box with any content that opens next to a button when people click it, such as a few filters or a longer explanation. The rest of the page still works while it is open. For a short text on hover, use a [tooltip](#tooltip), and for a task that needs all attention a [dialog](#dialog).',
  tags: ['zwe-popover'],
  eventsHint: 'Open and close the popover to see the events.',
  // A click on this option is also a click outside the popover, which already closes it.
  hiddenOptions: ['zwe-popover.isOpen'],

  playground: `
<div style="display: grid; place-items: center; min-height: 200px">
  <zwe-popover heading="Filters">
    <button slot="trigger" class="zwe-button --secondary" type="button">Filters</button>
    <form method="dialog" style="display: grid; gap: 16px">
      <zwe-select name="size" label="Size" value="m">
        <option value="s">Small</option>
        <option value="m">Medium</option>
        <option value="l">Large</option>
      </zwe-select>
      <zwe-checkbox name="stock" label="Only what is in stock"></zwe-checkbox>
      <button class="zwe-button --primary">Apply</button>
    </form>
  </zwe-popover>
</div>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-popover-width': '24rem',
    '--zwe-popover-padding': '16px',
  },

  examples: [
    {
      title: 'Explanation at an icon',
      text: 'The element with `slot="trigger"` opens it, and everything else is the content. An icon or a text works too: it gets the role of a button, and the keyboard can reach it. Give an icon a `label`, because that is its name for screen readers.',
      html: `
<div>
  Your score is 720
  <zwe-popover heading="How we calculate it">
    <zwe-icon slot="trigger" name="circle-question-mark" label="How we calculate it"></zwe-icon>
    We look at your payments of the last two years. <a href="#popover">Read more</a>
  </zwe-popover>
</div>`,
    },
    {
      title: 'Without a heading',
      text: 'The close button is next to the content then. Screen readers call the popover by the text of the button that opens it.',
      html: `
<div class="row">
  <zwe-popover placement="bottom-start">
    <button slot="trigger" class="zwe-button --secondary" type="button">Delivery</button>
    Order before 10 pm, and you have it tomorrow.
  </zwe-popover>
</div>`,
    },
    {
      title: 'Form',
      text: 'A form with `method="dialog"` closes the popover when everything in it is right, and sends nothing. Read its values in the `submit` event. The focus starts at the field with `autofocus`. With `closed-by="button"`, a click outside does not close it.',
      html: `
<div class="row">
  <zwe-popover heading="Rename the list" closed-by="button" placement="bottom-start">
    <button slot="trigger" class="zwe-button --secondary" type="button">Rename</button>
    <form method="dialog" style="display: grid; gap: 16px">
      <zwe-input name="name" label="Name" value="Holiday" is-required autofocus></zwe-input>
      <button class="zwe-button --primary">Save</button>
    </form>
  </zwe-popover>
</div>`,
    },
    {
      title: 'With a tooltip',
      text: 'Put the [tooltip](#tooltip) in the slot, around the button. It goes away while the popover is open.',
      html: `
<div class="row">
  <zwe-popover heading="Share" placement="bottom-start">
    <zwe-tooltip slot="trigger" text="Share">
      <button class="zwe-button --text" type="button"><zwe-icon name="external-link"></zwe-icon></button>
    </zwe-tooltip>
    <zwe-input label="Link" value="https://example.com/list/7" is-readonly></zwe-input>
  </zwe-popover>
</div>`,
    },
    {
      title: 'Placement',
      text: 'The same twelve positions as a [tooltip](#tooltip): the first word is the side, and the second one says which edges line up. It moves to another side when there is no room, and follows the button when the page scrolls.',
      html: SIDES.map(
        side => `<div class="row">${side.map(placementButton).join('')}</div>`,
      ).join(''),
      code: `
<zwe-popover heading="Placement" placement="bottom-start">
  <button slot="trigger" class="zwe-button --tertiary" type="button">bottom-start</button>
  Starts where the button starts.
</zwe-popover>`,
    },
    {
      title: 'Distance',
      text: 'Set `distance` to the number of pixels between the button and the popover, 6 by default. With a negative number, the popover covers a part of the button. When it has to move to another side, the default is used instead of a negative one.',
      html: `
<div class="row">
  <zwe-popover distance="20">
    <button slot="trigger" class="zwe-button --tertiary" type="button">20</button>
    Further away
  </zwe-popover>
  <zwe-popover distance="-10">
    <button slot="trigger" class="zwe-button --tertiary" type="button">-10</button>
    Over the edge
  </zwe-popover>
</div>`,
    },
    {
      title: 'Long content',
      text: 'The popover gets as high as there is room next to the button. Then the content scrolls, while the heading and the close button stay visible.',
      html: `
<div class="row">
  <zwe-popover heading="Sending something back">
    <button slot="trigger" class="zwe-button --secondary" type="button">Read the rules</button>
    ${PARAGRAPH.repeat(12)}
  </zwe-popover>
</div>`,
      code: `
<zwe-popover heading="Sending something back">
  <button slot="trigger" class="zwe-button --secondary" type="button">Read the rules</button>
  <p>You can send back everything within 30 days. …</p>
</zwe-popover>`,
    },
    {
      title: 'Your own style',
      text: 'Colors, width and spacing are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-popover-background: #fbeef8;
    --zwe-popover-color: #3b0a22;
    --zwe-popover-border-color: #7a2f6b;
    --zwe-popover-width: 16rem;
    --zwe-color-accent: #7a2f6b;
  }

  .plum::part(heading) {
    font-style: italic;
  }
</style>
<div class="row">
  <zwe-popover class="plum" heading="Gift wrap">
    <button slot="trigger" class="zwe-button --secondary" type="button">Is it a gift?</button>
    It is free this week. Choose it when you pay.
  </zwe-popover>
</div>`,
    },
  ],

  keyboard: [
    ['Enter or Space', 'On the trigger: opens or closes the popover'],
    [
      'Tab',
      'Moves through the popover and then on to the page, which closes it if closed-by is any',
    ],
    [
      'Escape',
      'Closes the popover, but not a dialog around it. An open menu or tooltip in it goes first',
    ],
    ['Arrow keys', 'Scroll content that is too long'],
  ],

  accessibility: [
    'Set `heading`, because screen readers announce it when the popover opens. Without it, they use the text of the trigger.',
    'Screen readers say that the trigger opens something, and whether it is open now.',
    'The focus goes to the element with `autofocus`, or else to the content. After closing, it goes back to the trigger, unless people clicked on something else.',
    'When code opens the popover, the focus stays where it is, unless something in the content has `autofocus`.',
    'With `closed-by="none"` there is no close button, so tell people that the trigger closes it, or give them another button.',
    'For people who ask their system for reduced motion, it does not fade in.',
  ],
};
