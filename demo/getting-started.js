import { toastService } from '@zovorap/web-elements';

// For the button of the live example.
Object.assign(window, { toastService });

const imports = (name, tags) =>
  tags.map(tag => `import '${name}/components/${tag}.js';`).join('\n');

const questions = `
<zwe-accordion>
  <zwe-accordion-item heading="Can I return something?" is-open>Yes, within 30 days.</zwe-accordion-item>
  <zwe-accordion-item heading="Do you ship abroad?">To most of Europe.</zwe-accordion-item>
</zwe-accordion>`;

const light = {
  text: '#1e1b4b',
  background: '#ffffff',
  border: '#c7c5e8',
  hover: '#eef0ff',
  accent: '#4338ca',
  danger: '#b3261e',
};

const dark = {
  text: '#ecebff',
  background: '#17162b',
  border: '#4a4880',
  hover: '#2a2850',
  accent: '#a5b4fc',
  danger: '#ff9b8f',
};

/** A CSS rule that sets the theme variables to these colors. */
const colorRule = (selector, colors, indent = '') =>
  [
    `${indent}${selector} {`,
    ...Object.entries(colors).map(
      ([name, color]) => `${indent}  --zwe-color-${name}: ${color};`,
    ),
    `${indent}}`,
  ].join('\n');

const themedSample = theme => `
<section class="own-colors" data-zwe-theme="${theme}">
  <zwe-toggle label="Notifications" is-checked></zwe-toggle>
  <zwe-input label="Name" value="Robin"></zwe-input>
  <div class="row">
    <button class="zwe-button --primary" type="button">Save</button>
    <button class="zwe-button --text" type="button">Cancel</button>
    <button class="zwe-button --danger" type="button">Delete</button>
  </div>
</section>`;

export default {
  summary:
    'Two steps: load the elements with [JavaScript](#start-javascript), and give them their look with [styles](#start-styling).',

  javascriptNote:
    'Everything you need to load the elements, use them and react to what people do.',

  /** What goes in the section about JavaScript. `cdn` is the address of the files for pages without a build step. */
  javascript: ({ name, cdn }) => [
    {
      title: 'Install from npm',
      text: 'The package has all elements, and nothing else to install.',
      code: `npm install ${name}`,
    },
    {
      title: 'Import the elements you use',
      text: 'Each import registers its own element, so your app only loads what it needs. Do this once, where your app starts.',
      code: `
${imports(name, ['zwe-accordion', 'zwe-accordion-item'])}`,
    },
    {
      title: 'Use the tags',
      text: 'They work like any other HTML tag. The menu lists all elements, with their options.',
      html: questions,
    },
    {
      title: 'Properties and events',
      text: 'An attribute such as `is-open` is the property `isOpen` in code. The names of events start with `zwe`, and `event.detail` says what changed. Listen on the element itself, because not every event bubbles.',
      code: `
const item = document.querySelector('zwe-accordion-item');

item.isOpen = true;
item.addEventListener('zweToggle', event => {
  console.log(event.detail.isOpen);
});`,
    },
    {
      title: 'Services',
      text: 'Some things need no tag. Import `toastService` to show a [toast](#toast), `dialogService` to ask a question in a [dialog](#dialog), and `formService` to set up all form elements at once. They need npm, and don\u2019t work with the script tag below.',
      html: `
<div class="row">
  <button class="zwe-button --primary" type="button" onclick="toastService.show({ content: 'Your changes are saved.' })">Show a toast</button>
</div>`,
      code: `
import { toastService } from '${name}';

toastService.show({ content: 'Your changes are saved.' });`,
    },
    {
      title: 'In React',
      text: 'React 19 passes properties and events to custom elements directly.',
      code: `
${imports(name, ['zwe-accordion', 'zwe-accordion-item'])}

export function Questions() {
  return (
    <zwe-accordion is-multiple>
      <zwe-accordion-item
        heading="Can I return something?"
        onzweToggle={event => console.log(event.detail.isOpen)}
      >
        Yes, within 30 days.
      </zwe-accordion-item>
    </zwe-accordion>
  );
}`,
    },
    {
      title: 'In Stencil',
      text: 'Put the imports in the file that `globalScript` in `stencil.config.ts` points to.',
      code: `
// stencil.config.ts
globalScript: 'src/global.ts',

// src/global.ts
${imports(name, ['zwe-accordion', 'zwe-accordion-item'])}`,
    },
    {
      title: 'Without a build step',
      text: 'Add one script tag. Elements load when the page first uses them.',
      code: `
<script type="module" src="${cdn}/web-elements.esm.js"></script>`,
    },
  ],

  stylingNote:
    'Everything you need to load a stylesheet, choose a theme and use your own colors.',

  /** What goes in the section about styling. `stylesheets` is a table as HTML. */
  styling: ({ name, cdn, stylesheets }) => [
    {
      title: 'Load a stylesheet',
      text: 'Load one of these two, once for the whole page.',
      html: stylesheets,
      code: `
import '${name}/theme.css';`,
    },
    {
      title: 'In Stencil',
      text: 'A CSS import in JavaScript has no effect there. Put the stylesheet in the SCSS file that `globalStyle` in `stencil.config.ts` points to.',
      code: `
@import '~${name}/theme.css';`,
    },
    {
      title: 'Without a build step',
      text: 'Add a link to the head of the page. The file of `theme.css` has a different name here.',
      code: `
<link rel="stylesheet" href="${cdn}/web-elements.css">`,
    },
    {
      title: 'Choose a theme',
      text: 'Put `data-zwe-theme` on `html` or `body`. The themes do nothing without it. `auto` follows the system setting, and `light` and `dark` are fixed. Without a theme, a dark page needs `color-scheme: dark` on `html`. Otherwise the elements use the browser\u2019s light colors, and a toggle that is on is black, for example.',
      code: `
<html data-zwe-theme="auto">`,
    },
    {
      title: 'Use your own colors',
      text: 'Set the color variables in your own stylesheet. All elements and buttons follow them. The first rule is for every theme, and the other two change the colors for dark. Does your app have only one look? Then you only need the first rule, with `data-zwe-theme` set to `light` or `dark`.',
      html: `
<style>
${colorRule('.own-colors', light)}
${colorRule('.own-colors[data-zwe-theme="dark"]', dark)}
</style>
<div class="themed">${themedSample('light')}${themedSample('dark')}
</div>`,
      code: `
${colorRule('[data-zwe-theme]', light)}

${colorRule('[data-zwe-theme="dark"]', dark)}

@media (prefers-color-scheme: dark) {
${colorRule('[data-zwe-theme="auto"]', dark, '  ')}
}`,
    },
    {
      title: 'Use the colors that your app already has',
      text: 'A variable can point to one of your own. In SCSS, put a Sass variable in `#{}`, or the browser gets its name instead of the color.',
      code: `
[data-zwe-theme] {
  /* A CSS variable */
  --zwe-color-accent: var(--brand);

  /* A Sass variable */
  --zwe-color-danger: #{$red};
}`,
    },
    {
      title: 'Change one element',
      text: 'Each element also has variables of its own, which win over the theme. They are listed on its own page, under "CSS custom properties", such as for the [toggle](#toggle-reference).',
      html: `
<style>
  .night-mode {
    --zwe-toggle-active-color: #c2410c;
  }
</style>
<zwe-toggle class="night-mode" label="Night mode" is-checked></zwe-toggle>`,
      code: `
.night-mode {
  --zwe-toggle-active-color: #c2410c;
}

<zwe-toggle class="night-mode" label="Night mode" is-checked></zwe-toggle>`,
    },
  ],

  stylesheets: [
    [
      '`theme.css`',
      'The light and dark themes, and the [button](#button) classes',
      'Your app has its own styles',
    ],
    [
      '`app.css`',
      'The same, and [default styles](#app-styles) for plain tags, such as headings and links',
      'You want the library to style the whole app',
    ],
  ],
};
