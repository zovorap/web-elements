import '@zovorap/web-elements/components/zwe-toggle.js';

export default {
  id: 'toggle',
  title: 'Toggle',
  summary:
    'A switch for one setting that is on or off. It does the same as a [checkbox](#checkbox), but looks different.',
  tags: ['zwe-toggle'],
  eventsHint: 'Turn the toggle on or off to see the events.',

  playground: `
<zwe-toggle name="notifications" label="Notifications" is-checked></zwe-toggle>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-toggle-size': '1.25rem',
  },

  examples: [
    {
      title: 'List of settings',
      text: 'With `label-position="start"`, the label comes first. Make the toggle as wide as its container to line up the switches at the end.',
      html: `
<style>
  .settings zwe-toggle {
    inline-size: 100%;
  }
</style>
<div class="card settings">
  <zwe-toggle label="Notifications" label-position="start" is-checked></zwe-toggle>
  <zwe-toggle label="Sounds" label-position="start"></zwe-toggle>
  <zwe-toggle label="Automatic updates" label-position="start" is-checked></zwe-toggle>
</div>`,
    },
    {
      title: 'Small',
      text: 'With `variant="small"`, the switch is smaller, and the label keeps its size. That suits a part of a page, such as a card or a table.',
      html: `
<zwe-toggle variant="small" label="Show weekends" is-checked></zwe-toggle>`,
    },
    {
      title: 'Rich label',
      text: 'Put text and links inside the tag when `label` is not enough. A click on a link opens it and leaves the toggle as it is.',
      html: `
<zwe-toggle name="statistics">
  Share usage statistics, <a href="#toggle">see what we collect</a>
</zwe-toggle>`,
    },
    {
      title: 'Explanation next to the label',
      text: 'With `tooltip`, there is an icon next to the label. A click on the icon leaves the toggle as it is.',
      html: `
<zwe-toggle label="Private mode" tooltip="Other people can not see when you are online"></zwe-toggle>`,
    },
    {
      title: 'In a form',
      text: 'While the toggle is on, the form sends its `value` under its `name`. With `is-required`, the form can only be sent when it is on.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-toggle name="backup" value="daily" label="Back up every day" is-checked></zwe-toggle>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-toggle name="backup" value="daily" label="Back up every day" is-checked></zwe-toggle>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Disabled',
      text: "People can't change a disabled toggle, and the form leaves it out.",
      html: `
<div class="row">
  <zwe-toggle label="Off" is-disabled></zwe-toggle>
  <zwe-toggle label="On" is-checked is-disabled></zwe-toggle>
</div>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and size are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum {
    --zwe-toggle-active-color: #7a2f6b;
    --zwe-toggle-mark-color: #ffd84d;
    --zwe-toggle-size: 1.75rem;
  }
</style>
<zwe-toggle class="plum" label="Gift wrap" is-checked></zwe-toggle>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the toggle'],
    ['Space', 'Turns it on or off'],
  ],

  accessibility: [
    'The switch is a real checkbox of the browser with the role `switch`, so screen readers can announce it as on or off. The label can be clicked too.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'To leave out a visible label, for example in a table, set `label` anyway and hide it with `zwe-toggle::part(label) { display: none; }`. Screen readers still announce it.',
    'A missing required choice shows an error below it, when people leave it or send the form. The [input](#input) page shows how to change the text.',
    'The position of the thumb shows the state too, not only the color.',
  ],
};
