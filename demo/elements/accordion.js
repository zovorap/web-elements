import '@zovorap/web-elements/components/zwe-accordion.js';
import '@zovorap/web-elements/components/zwe-accordion-item.js';

export default {
  id: 'accordion',
  title: 'Accordion',
  summary:
    'Stacks sections of content under headings, so people open only the parts they need.',
  tags: ['zwe-accordion', 'zwe-accordion-item'],

  // The accordion sets this one itself.
  hiddenOptions: ['zwe-accordion-item.headingLevel'],
  eventsHint: 'Open an item to see its events.',

  playground: `
<zwe-accordion>
  <zwe-accordion-item heading="When will my order arrive?" is-open>
    Orders placed before 2 pm leave the same day and take two to four working days.
  </zwe-accordion-item>
  <zwe-accordion-item heading="Can I return something?">
    Yes. Send it back unused within 30 days, and we refund the full price.
  </zwe-accordion-item>
  <zwe-accordion-item heading="Do you ship abroad?">
    We ship to most of Europe. The checkout shows the cost for your country.
  </zwe-accordion-item>
</zwe-accordion>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-accordion-padding-block': '14px',
    '--zwe-accordion-padding-inline': '12px',
    '--zwe-accordion-duration': '200ms',
  },

  examples: [
    {
      title: 'Several open at once',
      text: 'Opening an item normally closes the others. Add `is-multiple` when people need to compare sections.',
      html: `
<zwe-accordion is-multiple>
  <zwe-accordion-item heading="Free plan" is-open>Three projects and one member.</zwe-accordion-item>
  <zwe-accordion-item heading="Team plan" is-open>Unlimited projects and ten members.</zwe-accordion-item>
</zwe-accordion>`,
    },
    {
      title: 'Rich heading',
      text: 'Use the `heading` slot when the text alone is not enough. Keep links and buttons out of it, because the whole heading is already a button.',
      html: `
<zwe-accordion>
  <zwe-accordion-item>
    <span slot="heading">Payment <small>Visa ending in 4242</small></span>
    Your next payment is on the first of the month.
  </zwe-accordion-item>
  <zwe-accordion-item>
    <span slot="heading">Delivery <small>Standard</small></span>
    Two to four working days.
  </zwe-accordion-item>
</zwe-accordion>`,
    },
    {
      title: 'Disabled item',
      text: 'A disabled item keeps its place in the list, but people cannot open it and arrow keys skip it.',
      html: `
<zwe-accordion>
  <zwe-accordion-item heading="Your details">Name and email address.</zwe-accordion-item>
  <zwe-accordion-item heading="Review" is-disabled>Finish your details first.</zwe-accordion-item>
</zwe-accordion>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and spacing are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .boxed {
    --zwe-accordion-border-color: transparent;
    --zwe-accordion-hover-background: #ffd84d;
    --zwe-accordion-icon-color: currentColor;
    --zwe-accordion-focus-color: currentColor;
    --zwe-accordion-padding-inline: 20px;
  }

  .boxed zwe-accordion-item {
    margin-block-end: 8px;
    background: #fff1b8;
    color: #1f1a00;
  }

  .boxed zwe-accordion-item::part(button) {
    font-size: 1.125rem;
  }
</style>
<zwe-accordion class="boxed">
  <zwe-accordion-item heading="Opening hours" is-open>Every day from 9 to 18.</zwe-accordion-item>
  <zwe-accordion-item heading="Getting here">Tram 4 stops at the door.</zwe-accordion-item>
</zwe-accordion>`,
    },
  ],

  keyboard: [
    ['Enter or Space', 'Opens or closes the focused item'],
    [
      'Down arrow, Up arrow',
      'Moves to the next or previous heading, and wraps around at the ends',
    ],
    ['Home, End', 'Moves to the first or last heading'],
    ['Tab', 'Moves to the next heading, or into open content'],
  ],

  accessibility: [
    'Every heading is a real heading with a button in it. Set `heading-level` so that it fits the outline of your page.',
    'Screen readers announce whether an item is expanded, and each open section is a region named after its heading.',
    'Closed content is hidden from screen readers and from the Tab key.',
    'The animation is off for people who ask their system for reduced motion.',
  ],
};
