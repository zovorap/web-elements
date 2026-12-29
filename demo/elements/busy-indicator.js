import '@zovorap/web-elements/components/zwe-busy-indicator.js';

export default {
  id: 'busy-indicator',
  title: 'Busy indicator',
  summary:
    'Shows that something is loading or being saved, over a part of the page, over all of it, or in a line of text.',
  tags: ['zwe-busy-indicator'],

  playground: `
<div class="card" style="position: relative">
  <zwe-busy-indicator is-busy></zwe-busy-indicator>
  <h3>Your subscription</h3>
  <p>Renews on 1 March.</p>
  <button class="zwe-button --secondary" type="button">Change date</button>
</div>`,

  // What to suggest in the empty styling fields, and the opacity in percent that a background starts with.
  hints: {
    '--zwe-busy-indicator-background': '75',
    '--zwe-busy-indicator-size': '3rem',
    '--zwe-busy-indicator-duration': '0.8s',
  },

  examples: [
    {
      title: 'Spinner or dots',
      text: 'It covers the closest parent that has a CSS `position`, and blocks the mouse there. Give a parent that is still empty a `min-height`, so that the indicator fits.',
      html: `
<div class="card" style="position: relative; min-height: 140px">
  <zwe-busy-indicator is-busy></zwe-busy-indicator>
</div>
<div class="card" style="position: relative; min-height: 140px">
  <zwe-busy-indicator is-busy type="dots" label="Loading orders"></zwe-busy-indicator>
</div>`,
    },
    {
      title: 'Only for longer waits',
      text: 'It appears after `delay`, 500 milliseconds by default, and then stays for at least `min-duration`, 1000 by default. So a quick answer shows nothing, and a slower one never makes it flash.',
      html: `
<div class="card" style="position: relative">
  <zwe-busy-indicator id="orders"></zwe-busy-indicator>
  <h3>Orders</h3>
  <p>Three orders are on their way.</p>
  <div class="row">
    <button class="zwe-button --secondary" type="button" onclick="orders.isBusy = true; setTimeout(() => (orders.isBusy = false), 300)">Wait 0.3 s</button>
    <button class="zwe-button --secondary" type="button" onclick="orders.isBusy = true; setTimeout(() => (orders.isBusy = false), 600)">Wait 0.6 s</button>
  </div>
</div>`,
      code: `
<div style="position: relative">
  <zwe-busy-indicator id="orders"></zwe-busy-indicator>
  …
</div>

<script type="module">
  const indicator = document.querySelector('#orders');

  indicator.isBusy = true;
  await loadOrders();
  indicator.isBusy = false;
</script>`,
    },
    {
      title: 'Whole page',
      text: 'With `placement="page"`, it covers the window, wherever the tag is.',
      html: `
<div class="row">
  <button class="zwe-button --secondary" type="button" onclick="wholePage.isBusy = true; setTimeout(() => (wholePage.isBusy = false), 3000)">Cover the page for 3 s</button>
  <zwe-busy-indicator id="wholePage" placement="page" label="Saving changes"></zwe-busy-indicator>
</div>`,
      code: `
<zwe-busy-indicator placement="page" label="Saving changes"></zwe-busy-indicator>`,
    },
    {
      title: 'In text or a button',
      text: 'With `placement="inline"`, it is as large as the text and has the same color. In a [button](#button), put it where an icon would go, and add `aria-hidden="true"` if the button already says what is happening.',
      html: `
<p>
  <zwe-busy-indicator is-busy placement="inline" label="Reconnecting"></zwe-busy-indicator>
</p>
<div class="row">
  <button class="zwe-button --primary" type="button" disabled>
    <zwe-busy-indicator is-busy placement="inline" aria-hidden="true"></zwe-busy-indicator> Saving
  </button>
  <button class="zwe-button --secondary" type="button" disabled>
    <zwe-busy-indicator is-busy placement="inline" type="dots"></zwe-busy-indicator>
  </button>
</div>`,
    },
    {
      title: 'Your own style',
      text: 'Color, size, background and speed are CSS custom properties, and they win over the [theme](#theming). Use a background with some transparency, so that the content stays visible. For anything else, style the parts with `::part()`.',
      html: `
<style>
  .night {
    --zwe-busy-indicator-color: #ffd84d;
    --zwe-busy-indicator-size: 64px;
    --zwe-busy-indicator-background: rgb(30 20 60 / 0.85);
    --zwe-busy-indicator-duration: 2s;
  }
</style>
<div class="card" style="position: relative">
  <h3>Opening hours</h3>
  <p>Every day from 9 to 18.</p>
  <p>Closed on public holidays.</p>
  <zwe-busy-indicator class="night" is-busy></zwe-busy-indicator>
</div>`,
    },
  ],

  accessibility: [
    'Screen readers announce the `label` when the indicator appears, or "Loading" if there is none. Say what is loading when there is more than one on the page.',
    'To announce a text without showing it, for example in another language, set `label` and hide it with `zwe-busy-indicator::part(label) { display: none; }`.',
    'Add `aria-hidden="true"` when text next to it already says the same.',
    'It blocks the mouse but not the keyboard. Put `inert` on the content below it until the wait is over, and keep the indicator outside of that content.',
    'For people who ask their system for reduced motion, it fades slowly instead of moving.',
  ],
};
