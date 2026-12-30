import '@zovorap/web-elements/components/zwe-textarea.js';

export default {
  id: 'textarea',
  title: 'Textarea',
  summary:
    'A field for text of several lines. For a single line, use an [input](#input).',
  tags: ['zwe-textarea'],
  eventsHint: 'Type something to see the events.',

  playground: `
<zwe-textarea label="Message" name="message" placeholder="What can we do for you?" max-length="200" has-counter></zwe-textarea>`,

  examples: [
    {
      title: 'Grows with its text',
      text: 'With `is-auto-sized`, the field is always as high as its text. Set `rows` to start higher than one line.',
      html: `
<zwe-textarea label="Note" is-auto-sized value="Type a few more lines here."></zwe-textarea>`,
    },
    {
      title: 'Only a line below',
      text: 'With `variant="underlined"`, the field has only a bottom border. To give all fields of your app this look, set it once with `formService`. The `variant` of a single field wins over that, so `variant="outlined"` brings back the full border.',
      html: `
<zwe-textarea variant="underlined" label="Remarks" placeholder="Anything else?" is-auto-sized></zwe-textarea>`,
      code: `
<zwe-textarea variant="underlined" label="Remarks" placeholder="Anything else?" is-auto-sized></zwe-textarea>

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
<zwe-textarea variant="filled" label="Remarks" placeholder="Anything else?" is-auto-sized></zwe-textarea>`,
    },
    {
      title: 'In a form',
      text: 'An error shows up when people leave the field or send the form, and goes away when the text is right. The [input](#input) page shows how to change the texts.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-textarea name="feedback" label="Feedback" max-length="100" has-counter is-required></zwe-textarea>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-textarea name="feedback" label="Feedback" max-length="100" has-counter is-required></zwe-textarea>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Disabled and read-only',
      text: "People can't change either of them. They can still select a read-only text, and only that one is sent with the form.",
      html: `
<zwe-textarea label="Disabled" value="Not sent" rows="2" is-disabled></zwe-textarea>
<zwe-textarea label="Read-only" value="Sent" rows="2" is-readonly></zwe-textarea>`,
    },
    {
      title: 'Your own style',
      text: 'Colors are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .gift {
    --zwe-textarea-active-border-color: #7a2f6b;
    --zwe-textarea-border-color: #b98bb0;
  }
</style>
<zwe-textarea class="gift" label="Gift message"></zwe-textarea>`,
    },
  ],

  keyboard: [
    ['Tab', 'Moves to the field, and from there to the next one'],
    ['Enter', 'Starts a new line'],
  ],

  accessibility: [
    'Always set a `label`. A placeholder is not enough, because it is gone as soon as people type.',
    'To leave out a visible label, set `label` anyway and hide it with `zwe-textarea::part(label) { display: none; }`. Screen readers still announce it.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
  ],
};
