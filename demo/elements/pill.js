import '@zovorap/web-elements/components/zwe-pill.js';

export default {
  id: 'pill',
  title: 'Pill',
  summary:
    'A word or a number in a small round box, such as a status or a count. It only shows something, so people can not click it.',
  tags: ['zwe-pill'],

  // In a card, because some types would be hard to see on the background of the playground.
  playground: `
<div class="card">
  <span>Invoice 2041 <zwe-pill type="success" icon="check">Paid</zwe-pill></span>
</div>`,

  examples: [
    {
      title: 'Types',
      text: 'The type sets the color. They are the same colors as those of a [message](#message).',
      html: `
<div class="row">
  <zwe-pill>Draft</zwe-pill>
  <zwe-pill type="info">In review</zwe-pill>
  <zwe-pill type="success">Paid</zwe-pill>
  <zwe-pill type="warning">Due today</zwe-pill>
  <zwe-pill type="error">Overdue</zwe-pill>
</div>`,
      code: `
<zwe-pill>Draft</zwe-pill>
<zwe-pill type="info">In review</zwe-pill>
<zwe-pill type="success">Paid</zwe-pill>
<zwe-pill type="warning">Due today</zwe-pill>
<zwe-pill type="error">Overdue</zwe-pill>`,
    },
    {
      title: 'With an icon',
      text: 'Set `icon` to the name of an [icon](#icon). It helps people who do not see the difference between the colors.',
      html: `
<div class="row">
  <zwe-pill icon="clock">Planned</zwe-pill>
  <zwe-pill type="success" icon="circle-check">Delivered</zwe-pill>
  <zwe-pill type="error" icon="circle-x">Cancelled</zwe-pill>
</div>`,
      code: `
<zwe-pill icon="clock">Planned</zwe-pill>
<zwe-pill type="success" icon="circle-check">Delivered</zwe-pill>
<zwe-pill type="error" icon="circle-x">Cancelled</zwe-pill>`,
    },
    {
      title: 'Next to text',
      text: 'It looks the same everywhere, and stands in the middle of the line, also in a large and bold heading. If your headings have their own font, set `--zwe-font-family` for the [theme](#theming), so that the pill does not use it. Keep it to one or two words, because it never goes on to a second line.',
      html: `
<h3>Invoices <zwe-pill>12</zwe-pill></h3>
<p>Dark theme <zwe-pill type="info">New</zwe-pill></p>`,
    },
    {
      title: 'Your own style',
      text: 'Each type has a color and a background, such as `--zwe-pill-info-color`. With only a color, the background is a light tint of it. They win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-pill-neutral-color: light-dark(#7a2f6b, #f0c4e6);
  }

  .square::part(pill) {
    border-radius: 4px;
  }
</style>
<div class="row">
  <zwe-pill class="plum">Gift</zwe-pill>
  <zwe-pill class="plum square">Gift</zwe-pill>
</div>`,
    },
  ],

  accessibility: [
    'Screen readers read the text as a normal part of the page. The color and the icon are not announced, so the text has to say what the pill means.',
    'A number alone says little. Put it next to a word, or add one that only screen readers get.',
    'It can not have the focus. Only with a [tooltip](#tooltip) around it, the keyboard can reach it.',
  ],
};
