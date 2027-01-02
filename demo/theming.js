import tokens from '@theme/tokens.scss?raw';

const accordion = `
  <zwe-accordion>
    <zwe-accordion-item heading="Opening hours" is-open>Every day from 9 to 18.</zwe-accordion-item>
    <zwe-accordion-item heading="Getting here">Tram 4 stops at the door.</zwe-accordion-item>
  </zwe-accordion>`;

export default {
  summary:
    'Every element reads the same few CSS variables. Use the light and dark themes, or set the variables yourself.',

  examples: name => [
    {
      title: 'Light, dark or automatic',
      text: "Load the theme once and put `data-zwe-theme` on the page. `auto` follows the system setting, and `light` and `dark` are fixed. Without a theme, elements use the text color of the page, and the browser's light or dark colors. So a dark page without a theme needs `color-scheme: dark`.",
      code: `
import '${name}/theme.css';

<html data-zwe-theme="auto">`,
    },
    {
      title: 'Part of a page',
      text: 'The attribute works on any element. Everything inside it gets that theme, with its text and background color.',
      html: `
<div class="themed">
<section data-zwe-theme="light">${accordion}
</section>
<section data-zwe-theme="dark">${accordion}
</section>
</div>`,
      code: `
<section data-zwe-theme="light">
  <zwe-accordion>…</zwe-accordion>
</section>
<section data-zwe-theme="dark">
  <zwe-accordion>…</zwe-accordion>
</section>`,
    },
    {
      title: 'Your own theme',
      text: 'Pick a name and set only what you want to change. A theme of your own starts from the light one. For a dark one, set the colors and add `color-scheme: dark`.',
      html: `
<style>
  [data-zwe-theme="berry"] {
    --zwe-color-text: #3b0a22;
    --zwe-color-background: #fff4f8;
    --zwe-color-border: #e9b8cd;
    --zwe-color-hover: #ffe0ec;
    --zwe-color-accent: #b3125f;
    --zwe-font-family: Georgia, serif;
    --zwe-space: 0.3rem;
    --zwe-radius: 10px;
  }
</style>
<div class="themed">
<section data-zwe-theme="berry">${accordion}
</section>
</div>`,
      code: `
[data-zwe-theme="berry"] {
  --zwe-color-text: #3b0a22;
  --zwe-color-background: #fff4f8;
  --zwe-color-border: #e9b8cd;
  --zwe-color-hover: #ffe0ec;
  --zwe-color-accent: #b3125f;
  --zwe-font-family: Georgia, serif;
  --zwe-space: 0.3rem;
  --zwe-radius: 10px;
}

<section data-zwe-theme="berry">
  <zwe-accordion>…</zwe-accordion>
</section>`,
    },
    {
      title: 'One change everywhere',
      text: 'To change a color in every theme, use the selector `[data-zwe-theme]`. Name a theme in it to change only that one.',
      code: `
[data-zwe-theme] {
  --zwe-color-accent: #b3125f;
}

[data-zwe-theme="dark"] {
  --zwe-color-accent: #ff8fc0;
}

@media (prefers-color-scheme: dark) {
  [data-zwe-theme="auto"] {
    --zwe-color-accent: #ff8fc0;
  }
}`,
    },
  ],

  variablesNote:
    "Set these in a theme, or on any element that contains the ones you want to change. An element's own variables, such as `--zwe-accordion-border-color`, win over them.",
  variables: [...tokens.matchAll(/@prop (--[\w-]+): (.+)/g)].map(
    ([, name, docs]) => ({ name, docs }),
  ),
};
