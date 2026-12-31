import '@zovorap/web-elements/components/zwe-message.js';

export default {
  id: 'message',
  title: 'Message',
  summary:
    'A message that is part of the page, for example above a form. It looks like a [toast](#toast), but it stays in its place and does not close.',
  tags: ['zwe-message'],

  playground: `
<zwe-message type="warning" heading="Your trial ends tomorrow" content="Choose a plan to keep your projects."></zwe-message>`,

  examples: [
    {
      title: 'Types',
      text: 'The type sets the icon and the color.',
      html: `
<div class="messages">
  <zwe-message heading="A new version is available"></zwe-message>
  <zwe-message type="success" heading="Your changes are saved"></zwe-message>
  <zwe-message type="warning" heading="You are offline"></zwe-message>
  <zwe-message type="error" heading="The file could not be saved"></zwe-message>
</div>`,
      code: `
<zwe-message heading="A new version is available"></zwe-message>
<zwe-message type="success" heading="Your changes are saved"></zwe-message>
<zwe-message type="warning" heading="You are offline"></zwe-message>
<zwe-message type="error" heading="The file could not be saved"></zwe-message>`,
    },
    {
      title: 'Only text',
      text: 'Leave out the heading for a short note.',
      html: `
<zwe-message content="Changes can take a few minutes to show up."></zwe-message>`,
    },
    {
      title: 'HTML from a string',
      text: 'Set the `content` property when your code has the text as a string, for example from a translation file. It keeps the same safe tags as a [toast](#toast) and leaves out everything else. Escape anything that a user typed, at least each `&` and `<`: without that, a part of it can disappear, and it could use your classes or link to a bad site.',
      html: `
<zwe-message type="error" heading="The upload is not complete" content="<ul><li><code>report.pdf</code> is too large</li><li><code>photo.png</code> is <b>damaged</b></li></ul><p>Read <a href='#message'>how to fix them</a>.</p>"></zwe-message>`,
      code: `
message.content = \`
  <ul>
    <li><code>report.pdf</code> is too large</li>
    <li><code>photo.png</code> is <b>damaged</b></li>
  </ul>
  <p>Read <a href="/help/uploads">how to fix them</a>.</p>\`;`,
    },
    {
      title: 'Your own elements',
      text: "Put links, buttons and anything else inside the tag. They take the color of the message. This HTML is part of your page, so nothing is left out: never build it from text that you don't trust.",
      html: `
<zwe-message type="warning" heading="Your trial ends tomorrow">
  <p>Choose a plan to keep your projects, or <a href="#message">export them</a>.</p>
  <button class="zwe-button --secondary --small" style="margin-block-start: 12px">Choose a plan</button>
</zwe-message>`,
    },
    {
      title: 'Your own style',
      text: 'Each type has a background and a color, such as `--zwe-message-info-background`. With only a color, the background is a light tint of it. They win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-message-info-background: light-dark(#f6e3f1, #4a1c41);
    --zwe-message-info-color: light-dark(#7a2f6b, #f0c4e6);
  }

  .plum::part(message) {
    border-width: 0 0 0 4px;
  }
</style>
<zwe-message class="plum" heading="Gift wrap is free this week"></zwe-message>`,
    },
  ],

  accessibility: [
    'Screen readers read it as normal text of the page. If you add a message after the page has loaded and people should hear it at once, set `role="alert"` on the element.',
    'The icon and the color are not announced, so say what happened in the text.',
    'The heading is bold text and not a real heading. To make it one, put a heading tag inside the element instead of using `heading`.',
  ],
};
