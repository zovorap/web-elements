import '@zovorap/web-elements/components/zwe-icon.js';
import source from '@styles/button/button.scss?raw';

const looks = ['--primary', '--secondary', '--tertiary', '--text', '--danger'];

/** An on/off option for a class of the button. */
const toggle = name => ({
  label: name,
  read: button => button.classList.contains(name),
  write: (button, isOn) => button.classList.toggle(name, isOn),
});

const contents = {
  'label only': 'Save changes',
  'before label': '<zwe-icon name="check"></zwe-icon> Save changes',
  'after label': 'Save changes <zwe-icon name="check"></zwe-icon>',
  'icon only': '<zwe-icon name="check" label="Save changes"></zwe-icon>',
};

export default {
  id: 'button',
  title: 'Button',
  summary:
    'Styles your own tags as buttons. Add the class `zwe-button` and one of the five looks. There is no element to register, only the stylesheet `theme.css`.',
  tags: [],

  playground: `
<button class="zwe-button --primary" type="button">${contents['before label']}</button>`,

  options: [
    {
      label: 'look',
      choices: looks,
      read: button => looks.find(look => button.classList.contains(look)),
      write: (button, look) => {
        button.classList.remove(...looks);
        button.classList.add(look);
      },
    },
    {
      label: 'icon',
      choices: Object.keys(contents),
      read: button => {
        const icon = button.querySelector('zwe-icon');

        if (!icon) {
          return 'label only';
        }

        if (!button.textContent.trim()) {
          return 'icon only';
        }

        return button.firstChild === icon ? 'before label' : 'after label';
      },
      write: (button, content) => {
        button.innerHTML = contents[content];
      },
    },
    toggle('--small'),
    toggle('--disabled'),
    {
      label: 'disabled attribute',
      read: button => button.disabled,
      write: (button, isOn) => {
        button.disabled = isOn;
      },
    },
  ],

  classes: [...source.matchAll(/@class ([\w-]+): (.+)/g)].map(
    ([, name, docs]) => ({ name, docs }),
  ),

  examples: [
    {
      title: 'Five looks',
      text: 'Every button needs one of them. Use one primary button per page or dialog, so that the main action stands out.',
      html: `
<div class="row">
  <button class="zwe-button --primary" type="button">Primary</button>
  <button class="zwe-button --secondary" type="button">Secondary</button>
  <button class="zwe-button --tertiary" type="button">Tertiary</button>
  <button class="zwe-button --text" type="button">Text</button>
  <button class="zwe-button --danger" type="button">Danger</button>
</div>`,
    },
    {
      title: 'Small',
      text: 'Add `--small` where space is tight, such as in a table or a toolbar.',
      html: `
<div class="row">
  <button class="zwe-button --primary --small" type="button">Primary</button>
  <button class="zwe-button --secondary --small" type="button">Secondary</button>
  <button class="zwe-button --tertiary --small" type="button">Tertiary</button>
  <button class="zwe-button --text --small" type="button">Text</button>
  <button class="zwe-button --danger --small" type="button">Danger</button>
</div>`,
    },
    {
      title: 'With an icon',
      text: 'Put an [icon](#icon) before or after the label. Alone, it makes a square button and needs a `label` for screen readers.',
      html: `
<div class="row">
  <button class="zwe-button --primary" type="button"><zwe-icon name="download"></zwe-icon> Download</button>
  <button class="zwe-button --secondary" type="button">Next <zwe-icon name="arrow-right"></zwe-icon></button>
  <button class="zwe-button --tertiary" type="button"><zwe-icon name="settings" label="Settings"></zwe-icon></button>
  <button class="zwe-button --danger --small" type="button"><zwe-icon name="trash" label="Delete"></zwe-icon></button>
</div>`,
    },
    {
      title: 'Disabled',
      text: 'Use the `disabled` attribute on a real button. The class `--disabled` is for other tags. It stops the mouse but not the keyboard, so leave out `href` on a link and add `aria-disabled`.',
      html: `
<div class="row">
  <button class="zwe-button --primary" type="button" disabled>Attribute</button>
  <a class="zwe-button --secondary --disabled" role="link" aria-disabled="true">Link with the class</a>
</div>`,
    },
    {
      title: 'Your own style',
      text: 'Colors, spacing and corners follow the [theme](#theming). For one kind of button, normal CSS with a class of your own works. Load it after `theme.css`.',
      html: `
<style>
  .--round {
    border-radius: 99px;
  }
</style>
<div class="row">
  <button class="zwe-button --primary --round" type="button">Sign up</button>
</div>`,
    },
  ],

  accessibility: [
    'Use `<button>` for actions and `<a href>` for links. Both work with the keyboard by themselves, and a `<div>` does not.',
    'A button with only an icon needs a `label` on the icon. It becomes the name of the button.',
    'The class `--disabled` only changes how a tag looks and reacts to the mouse. Screen readers need `disabled` or `aria-disabled="true"`.',
    'The keyboard focus ring sits outside the button, so it stays visible on filled buttons.',
  ],
};
